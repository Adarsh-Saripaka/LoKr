import React from 'react';
import { EntropyMeter } from './EntropyMeter';
export const StrengthMeter = ({ password = '' }) => {
    return <EntropyMeter password={password} compact/>;
};
export default StrengthMeter;
