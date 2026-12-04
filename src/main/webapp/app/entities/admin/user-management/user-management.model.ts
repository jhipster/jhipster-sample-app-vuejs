export interface IUserManagement {
  login?: string;
  id?: number | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string;
  activated?: boolean | null;
  langKey?: string | null;
  imageUrl?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  authorities?: string[] | null;
}

export class UserManagement implements IUserManagement {
  constructor(
    public login?: string,
    public id?: number | null,
    public firstName?: string | null,
    public lastName?: string | null,
    public email?: string,
    public activated?: boolean | null,
    public langKey?: string | null,
    public imageUrl?: string | null,
    public createdBy?: string | null,
    public createdDate?: string | null,
    public lastModifiedBy?: string | null,
    public lastModifiedDate?: string | null,
    public authorities?: string[] | null,
  ) {
    this.activated = this.activated ?? true;
  }
}
