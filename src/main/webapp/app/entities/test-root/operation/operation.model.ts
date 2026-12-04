import { type IBankAccountMySuffix } from '@/entities/test-root/bank-account-my-suffix/bank-account-my-suffix.model';
import { type ILabel } from '@/entities/test-root/label/label.model';

export interface IOperation {
  id?: number;
  date?: string;
  description?: string | null;
  amount?: number;
  bankAccount?: IBankAccountMySuffix | null;
  labels?: ILabel[] | null;
}

export class Operation implements IOperation {
  constructor(
    public id?: number,
    public date?: string,
    public description?: string | null,
    public amount?: number,
    public bankAccount?: IBankAccountMySuffix | null,
    public labels?: ILabel[] | null,
  ) {}
}
