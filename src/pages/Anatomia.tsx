// Internal development route for the Anatomia da Aurelia (not linked from the case study). The figure itself
// lives in Decidir, next to the argument it explains.
import { Anatomy } from '@/components/anatomy/Anatomy';
import { SiteFrame } from './Site';

export default function Anatomia() {
  return (
    <SiteFrame title="Anatomia da Aurelia · desenvolvimento">
      <Anatomy />
    </SiteFrame>
  );
}
