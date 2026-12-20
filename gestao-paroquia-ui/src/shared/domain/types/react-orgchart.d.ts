declare module '@dabeng/react-orgchart' {
  import { ComponentType, ReactElement, ReactNode } from 'react';

  export interface OrganizationChartProps<TNode = Record<string, unknown>> {
    datasource: TNode | null;
    pan?: boolean;
    zoom?: boolean;
    chartClass?: string;
    NodeTemplate?: ComponentType<{ nodeData: TNode }>;
    draggable?: boolean;
    collapsible?: boolean;
    multipleSelect?: boolean;
    onClickNode?: (nodeData: TNode) => void;
    children?: ReactNode;
  }

  function OrganizationChart<TNode = Record<string, unknown>>(
    props: OrganizationChartProps<TNode>,
  ): ReactElement | null;
  export default OrganizationChart;
}
