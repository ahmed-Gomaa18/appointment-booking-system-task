import { AppointmentUtils } from '@modules/appointments/utils/appointment.util';

describe('AppointmentUtils', () => {
  let utils: AppointmentUtils;

  beforeEach(() => {
    utils = new AppointmentUtils();
  });

  describe('calculateTotalDurationInMinutes', () => {
    it('sums all service durations', () => {
      const services = [
        { durationInMinutes: 30 },
        { durationInMinutes: 45 },
        { durationInMinutes: 15 },
      ];

      expect(utils.calculateTotalDurationInMinutes(services)).toBe(90);
    });

    it('treats missing values as zero', () => {
      const services = [
        { durationInMinutes: 30 },
        {} as any,
        { durationInMinutes: 15 },
      ];
      expect(utils.calculateTotalDurationInMinutes(services)).toBe(45);
    });

    it('returns zero for empty array', () => {
      expect(utils.calculateTotalDurationInMinutes([])).toBe(0);
    });

    it('handles null duration values', () => {
      const services = [
        { durationInMinutes: 30 },
        { durationInMinutes: null as any },
        { durationInMinutes: 20 },
      ];
      expect(utils.calculateTotalDurationInMinutes(services)).toBe(50);
    });
  });

  describe('validateStartTime', () => {
    it('throws when start time is in the past', () => {
      const past = new Date(Date.now() - 1000);
      expect(() => utils.validateStartTime(past)).toThrow(
        'Start time must be in the future',
      );
    });

    it('passes when start time is in the future', () => {
      const future = new Date(Date.now() + 1000);
      expect(() => utils.validateStartTime(future)).not.toThrow();
    });
  });
});

