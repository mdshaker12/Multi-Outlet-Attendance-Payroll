// middleware-service/src/biometric-simulator.ts
export type BiometricPunch = {
  employeeId: string;
  outletId: string;
  timestamp: string;
  deviceId: string;
};

export class BiometricSimulator {
  private outletId: string;
  private deviceId: string;

  constructor(opts: { outletId: string; deviceId: string }) {
    this.outletId = opts.outletId;
    this.deviceId = opts.deviceId;
  }

  generatePunch(employeeId: string, date: Date): BiometricPunch {
    const ts = new Date(date);
    return {
      employeeId,
      outletId: this.outletId,
      timestamp: ts.toISOString(),
      deviceId: this.deviceId,
    };
  }
}