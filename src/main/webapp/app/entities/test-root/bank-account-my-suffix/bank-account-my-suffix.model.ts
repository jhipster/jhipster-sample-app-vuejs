import { type BankAccountType } from '@/entities/enumerations/bank-account-type.model';
import { type IUser } from '@/entities/user/user.model';

export interface IBankAccountMySuffix {
  id?: number;
  name?: string;
  bankNumber?: number | null;
  agencyNumber?: number | null;
  lastOperationDuration?: number | null;
  meanOperationDuration?: number | null;
  balance?: number;
  openingDay?: string | null;
  lastOperationDate?: string | null;
  active?: boolean | null;
  accountType?: keyof typeof BankAccountType | null;
  attachment?: string | null;
  attachmentContentType?: string | null;
  description?: string | null;
  user?: IUser | null;
}

export class BankAccountMySuffix implements IBankAccountMySuffix {
  constructor(
    public id?: number,
    public name?: string,
    public bankNumber?: number | null,
    public agencyNumber?: number | null,
    public lastOperationDuration?: number | null,
    public meanOperationDuration?: number | null,
    public balance?: number,
    public openingDay?: string | null,
    public lastOperationDate?: string | null,
    public active?: boolean | null,
    public accountType?: keyof typeof BankAccountType | null,
    public attachment?: string | null,
    public attachmentContentType?: string | null,
    public description?: string | null,
    public user?: IUser | null,
  ) {
    this.active = this.active ?? false;
  }
}
