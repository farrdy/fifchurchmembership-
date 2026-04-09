export interface CellGroup {
  id: string;
  name: string;
  location: string;
  leaderName: string;
  leaderAvatar: string;
}

/** Member row shown under an expanded cell group */
export interface CellGroupMember {
  id: string;
  name: string;
  surname: string;
  cellphone: string;
  avatar: string;
}
