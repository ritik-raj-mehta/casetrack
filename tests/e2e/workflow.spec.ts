import {test} from '@playwright/test';
import {runJourney} from './journey';
test('customer request through offline inspection and approved repair to collection',async({page,context})=>runJourney(page,context));
