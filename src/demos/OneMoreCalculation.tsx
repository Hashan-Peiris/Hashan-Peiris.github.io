import { createRoot } from 'react-dom/client';
import { Boxes } from 'lucide-react';
import { DemoLayout } from './DemoLayout';
import { Calculation } from './Calculation';

createRoot(document.getElementById('root')!).render(
  <DemoLayout
    title="One More Calculation"
    icon={Boxes}
    intro="Six ways to arrange the same atoms. Two models agree on the top three. Can you find the one with the lowest energy?"
    next={{ href: '/demos/crystal-keys/', title: 'Crystal Keys' }}
  >
    <Calculation />
  </DemoLayout>,
);
