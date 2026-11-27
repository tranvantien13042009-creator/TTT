import React from 'react';
import { EduFlowView, EduFlowViewProps } from './EduFlowView';

export const GroupStudyModal: React.FC<EduFlowViewProps> = (props) => {
  return <EduFlowView {...props} />;
};

export { EduFlowView };
