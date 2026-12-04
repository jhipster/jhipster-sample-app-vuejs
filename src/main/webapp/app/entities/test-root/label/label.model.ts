export interface ILabel {
  id?: number;
  labelName?: string;
}

export class Label implements ILabel {
  constructor(
    public id?: number,
    public labelName?: string,
  ) {}
}
