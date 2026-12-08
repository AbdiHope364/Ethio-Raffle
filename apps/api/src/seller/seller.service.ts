import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { prisma } from '@ethioluck/database';
import { SellerStatus, UserRole, KycStatus, AuditAction } from '@ethioluck/types';
import { RegisterSellerDto, UploadDocumentDto } from './dto/register-seller.dto';
import { VerifySellerDto } from './dto/verify-seller.dto';

@Injectable()
export class SellerService {
  async registerSeller(userId: string, dto: RegisterSellerDto) {
    const existingProfile = await prisma.sellerProfile.findUnique({
      where: { userId },
    });

    if (existingProfile) {
      throw new BadRequestException(`Seller profile already exists with status ${existingProfile.status}`);
    }

    const existingTin = await prisma.sellerProfile.findUnique({
      where: { tinNumber: dto.tinNumber },
    });

    if (existingTin) {
      throw new BadRequestException('A business with this TIN number is already registered');
    }

    const sellerProfile = await prisma.sellerProfile.create({
      data: {
        userId,
        businessName: dto.businessName,
        tinNumber: dto.tinNumber,
        status: 'PENDING' as any,
        business: {
          create: {
            companyName: dto.business.companyName,
            registrationNumber: dto.business.registrationNumber,
            address: dto.business.address,
            city: dto.business.city,
            subcity: dto.business.subcity,
          },
        },
        documents: dto.documents
          ? {
              create: dto.documents.map((doc) => ({
                type: doc.type as any,
                fileUrl: doc.fileUrl,
                status: 'PENDING' as any,
              })),
            }
          : undefined,
      },
      include: {
        business: true,
        documents: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: AuditAction.KYC_SUBMITTED as any,
        entityType: 'SellerProfile',
        entityId: sellerProfile.id,
        changesJson: JSON.stringify({ businessName: dto.businessName, tinNumber: dto.tinNumber }),
      },
    });

    return sellerProfile;
  }

  async uploadDocument(userId: string, dto: UploadDocumentDto) {
    const sellerProfile = await prisma.sellerProfile.findUnique({
      where: { userId },
    });

    if (!sellerProfile) {
      throw new NotFoundException('Seller profile not found. Please register as a seller first.');
    }

    const document = await prisma.sellerDocument.create({
      data: {
        sellerProfileId: sellerProfile.id,
        type: dto.type as any,
        fileUrl: dto.fileUrl,
        status: 'PENDING' as any,
      },
    });

    await prisma.sellerProfile.update({
      where: { id: sellerProfile.id },
      data: { status: 'UNDER_REVIEW' as any },
    });

    return document;
  }

  async getMySellerProfile(userId: string) {
    const sellerProfile = await prisma.sellerProfile.findUnique({
      where: { userId },
      include: {
        business: true,
        documents: true,
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!sellerProfile) {
      throw new NotFoundException('No seller profile found for this user');
    }

    return sellerProfile;
  }

  async getAllSellerApplications(statusFilter?: SellerStatus) {
    return prisma.sellerProfile.findMany({
      where: statusFilter ? { status: statusFilter as any } : undefined,
      include: {
        business: true,
        documents: true,
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async verifySellerApplication(adminUserId: string, dto: VerifySellerDto) {
    const sellerProfile = await prisma.sellerProfile.findUnique({
      where: { id: dto.sellerProfileId },
      include: { user: true },
    });

    if (!sellerProfile) {
      throw new NotFoundException('Seller profile not found');
    }

    let newStatus: SellerStatus;
    let userRoleToSet: UserRole = sellerProfile.user.role as UserRole;

    if (dto.action === 'APPROVE') {
      newStatus = SellerStatus.APPROVED;
      userRoleToSet = UserRole.SELLER;
    } else if (dto.action === 'REJECT') {
      newStatus = SellerStatus.REJECTED;
    } else {
      newStatus = SellerStatus.SUSPENDED;
    }

    // Update seller profile status
    const updatedProfile = await prisma.sellerProfile.update({
      where: { id: dto.sellerProfileId },
      data: { status: newStatus as any },
      include: {
        business: true,
        documents: true,
      },
    });

    // Update User role and verification status
    await prisma.user.update({
      where: { id: sellerProfile.userId },
      data: {
        role: userRoleToSet as any,
        isVerified: dto.action === 'APPROVE' ? true : sellerProfile.user.isVerified,
      },
    });

    // Update documents verification status if approved
    if (dto.action === 'APPROVE') {
      await prisma.sellerDocument.updateMany({
        where: { sellerProfileId: dto.sellerProfileId },
        data: {
          status: KycStatus.VERIFIED as any,
          verifiedAt: new Date(),
        },
      });
    }

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'KYC_SUBMITTED' as any,
        entityType: 'SellerProfile',
        entityId: dto.sellerProfileId,
        changesJson: JSON.stringify({ action: dto.action, reason: dto.reason }),
      },
    });

    return updatedProfile;
  }
}
