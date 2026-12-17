import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { prisma } from '@raffle/database';
import {
  SellerStatus,
  UserRole,
  AuditAction,
  DocumentType,
} from '@raffle/types';
import {
  RegisterSellerDto,
  UploadDocumentDto,
} from './dto/register-seller.dto';
import { VerifySellerDto } from './dto/verify-seller.dto';

@Injectable()
export class SellerService {
  private getDocumentFields(type: DocumentType, fileUrl: string) {
    switch (type) {
      case DocumentType.BUSINESS_LICENSE:
      case DocumentType.BUSINESS_REGISTRATION:
        return { licenseRef: fileUrl };

      case DocumentType.FAYDA_ID:
      case DocumentType.NATIONAL_ID:
      case DocumentType.PASSPORT:
        return { faydaIdDocUrl: fileUrl };

      case DocumentType.TIN_CERTIFICATE:
        // The current Seller schema has no TIN certificate URL field.
        return {};

      default:
        throw new BadRequestException('Unsupported document type');
    }
  }

  async registerSeller(userId: string, dto: RegisterSellerDto) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        phone: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existingSeller = await prisma.seller.findUnique({
      where: { userId },
    });

    if (existingSeller) {
      throw new BadRequestException(
        `Seller application already exists with status ${existingSeller.status}`,
      );
    }

    const existingTin = await prisma.seller.findFirst({
      where: { tinNumber: dto.tinNumber },
    });

    if (existingTin) {
      throw new BadRequestException(
        'A business with this TIN number is already registered',
      );
    }

    const documentData = dto.documents ?? [];

    const licenseDocument = documentData.find(
      (doc) =>
        doc.type === DocumentType.BUSINESS_LICENSE ||
        doc.type === DocumentType.BUSINESS_REGISTRATION,
    );

    const identityDocument = documentData.find(
      (doc) =>
        doc.type === DocumentType.FAYDA_ID ||
        doc.type === DocumentType.NATIONAL_ID ||
        doc.type === DocumentType.PASSPORT,
    );

    const seller = await prisma.$transaction(async (tx) => {
      const createdSeller = await tx.seller.create({
        data: {
          userId,
          businessName: dto.businessName || dto.business.companyName,
          contactPerson: user.fullName,
          phone: user.phone,
          tinNumber: dto.tinNumber,
          region: [dto.business.city, dto.business.subcity]
            .filter(Boolean)
            .join(', ') || 'Addis Ababa',
          licenseRef:
            licenseDocument?.fileUrl ||
            dto.business.registrationNumber ||
            null,
          faydaIdDocUrl: identityDocument?.fileUrl ?? null,
          status: SellerStatus.PENDING,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: userId,
          actorType: 'SELLER',
          action: AuditAction.KYC_SUBMITTED,
          entityType: 'SELLER',
          entityId: createdSeller.id,
          afterState: JSON.stringify({
            businessName: dto.businessName,
            companyName: dto.business.companyName,
            tinNumber: dto.tinNumber,
            registrationNumber: dto.business.registrationNumber,
            address: dto.business.address,
            city: dto.business.city,
            subcity: dto.business.subcity,
            submittedDocumentTypes: documentData.map((doc) => doc.type),
          }),
        },
      });

      return createdSeller;
    });

    return seller;
  }

  async uploadDocument(userId: string, dto: UploadDocumentDto) {
    const seller = await prisma.seller.findUnique({
      where: { userId },
    });

    if (!seller) {
      throw new NotFoundException(
        'Seller profile not found. Please register as a seller first.',
      );
    }

    const documentFields = this.getDocumentFields(dto.type, dto.fileUrl);

    const updatedSeller = await prisma.$transaction(async (tx) => {
      const updated = await tx.seller.update({
        where: { id: seller.id },
        data: {
          ...documentFields,
          status:
            seller.status === SellerStatus.APPROVED
              ? SellerStatus.APPROVED
              : SellerStatus.UNDER_REVIEW,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: userId,
          actorType: 'SELLER',
          action: AuditAction.KYC_SUBMITTED,
          entityType: 'SELLER',
          entityId: seller.id,
          afterState: JSON.stringify({
            documentType: dto.type,
            documentReferenceStored: Object.keys(documentFields).length > 0,
          }),
        },
      });

      return updated;
    });

    return {
      seller: updatedSeller,
      documentType: dto.type,
      stored: Object.keys(documentFields).length > 0,
      message:
        Object.keys(documentFields).length > 0
          ? 'Document reference saved'
          : 'This document type has no dedicated storage field in the current schema',
    };
  }

  async getMySellerProfile(userId: string) {
    const seller = await prisma.seller.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            role: true,
          },
        },
      },
    });

    if (!seller) {
      throw new NotFoundException(
        'No seller profile found for this user',
      );
    }

    return seller;
  }

  async getAllSellerApplications(statusFilter?: SellerStatus) {
    return prisma.seller.findMany({
      where: statusFilter ? { status: statusFilter } : undefined,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async verifySellerApplication(
    adminUserId: string,
    dto: VerifySellerDto,
  ) {
    const seller = await prisma.seller.findUnique({
      where: { id: dto.sellerProfileId },
      include: {
        user: true,
      },
    });

    if (!seller) {
      throw new NotFoundException('Seller profile not found');
    }

    let newStatus: SellerStatus;
    let userRoleToSet: UserRole = seller.user.role as UserRole;

    if (dto.action === 'APPROVE') {
      newStatus = SellerStatus.APPROVED;
      userRoleToSet = UserRole.SELLER;
    } else if (dto.action === 'REJECT') {
      newStatus = SellerStatus.REJECTED;
    } else {
      newStatus = SellerStatus.SUSPENDED;
    }

    return prisma.$transaction(async (tx) => {
      const updatedSeller = await tx.seller.update({
        where: { id: seller.id },
        data: {
          status: newStatus,
          rejectionReason:
            dto.action === 'APPROVE' ? null : dto.reason ?? null,
        },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              phone: true,
              role: true,
            },
          },
        },
      });

      await tx.user.update({
        where: { id: seller.userId },
        data: {
          role: userRoleToSet,
          isVerified:
            dto.action === 'APPROVE'
              ? true
              : seller.user.isVerified,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: adminUserId,
          actorType: 'ADMIN',
          action:
            dto.action === 'APPROVE'
              ? AuditAction.KYC_VERIFIED
              : AuditAction.KYC_SUBMITTED,
          entityType: 'SELLER',
          entityId: seller.id,
          beforeState: JSON.stringify({
            status: seller.status,
            userRole: seller.user.role,
          }),
          afterState: JSON.stringify({
            status: newStatus,
            userRole: userRoleToSet,
            action: dto.action,
            reason: dto.reason ?? null,
          }),
        },
      });

      return updatedSeller;
    });
  }
}
