import React from 'react';
import { EntropyMeter } from './EntropyMeter';

export const StrengthMeter: React.FC<{ password?: string }> = ({ password = '' }) => {
  return <EntropyMeter password={password} compact />;
};
export default StrengthMeter;
