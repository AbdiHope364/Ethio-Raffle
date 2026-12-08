import { DocumentType } from '@ethioluck/types';

export class BusinessInfoDto {
  companyName!: string;
  registrationNumber!: string;
  address!: string;
  city!: string;
  subcity?: string;
}

export class UploadDocumentDto {
  type!: DocumentType;
  fileUrl!: string;
}

export class RegisterSellerDto {
  businessName!: string;
  tinNumber!: string;
  business!: BusinessInfoDto;
  documents?: UploadDocumentDto[];
}
