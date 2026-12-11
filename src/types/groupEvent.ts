interface GroupEvent {
  groupName: string;
  subgroupName: string;
  startTime: string;
  isSteeringAvailable: boolean;
  isBrakingAvailable: boolean;
  isLateJoin: boolean;
  isRubberBanding: boolean;
}
export { GroupEvent };
