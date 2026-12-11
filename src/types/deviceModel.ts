interface DeviceModel {
  modelId: number;
  modelName: string;
  controllable: boolean | undefined;
  maxIncline: number | undefined;
  accuracy: number | undefined;
  leftRightBalanceAdjustable: boolean | undefined;
  slopeAdjustable: boolean | undefined;
  zeroCadenceExploitable: boolean | undefined;
}

export { DeviceModel };
