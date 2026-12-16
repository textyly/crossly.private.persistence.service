import { ExpressLayerType } from '@opentelemetry/instrumentation-express';

export const instrumentedImports = ['express'];
export const untracedLayers = [ExpressLayerType.MIDDLEWARE, ExpressLayerType.ROUTER];
