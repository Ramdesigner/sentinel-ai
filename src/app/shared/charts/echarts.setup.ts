/**
 * Tree-shaken Apache ECharts build (Apache-2.0). Loaded lazily by <sn-chart>,
 * so it never lands in the initial bundle.
 */
import * as echarts from 'echarts/core';
import {
  BarChart, FunnelChart, GaugeChart, GraphChart, HeatmapChart, LineChart, PieChart, RadarChart, ScatterChart, SankeyChart, TreemapChart,
} from 'echarts/charts';
import {
  DatasetComponent, GraphicComponent, GridComponent, LegendComponent, MarkAreaComponent, MarkLineComponent, MarkPointComponent,
  PolarComponent, RadarComponent, TitleComponent, TooltipComponent, VisualMapComponent,
} from 'echarts/components';
import { LabelLayout, UniversalTransition } from 'echarts/features';
import { SVGRenderer } from 'echarts/renderers';

echarts.use([
  BarChart, FunnelChart, GaugeChart, GraphChart, HeatmapChart, LineChart, PieChart, RadarChart, ScatterChart, SankeyChart, TreemapChart,
  DatasetComponent, GraphicComponent, GridComponent, LegendComponent, MarkAreaComponent, MarkLineComponent, MarkPointComponent,
  PolarComponent, RadarComponent, TitleComponent, TooltipComponent, VisualMapComponent,
  LabelLayout, UniversalTransition, SVGRenderer,
]);

export { echarts };
