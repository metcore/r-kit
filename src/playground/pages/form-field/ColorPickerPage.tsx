import illust from '../../../assets/images/forms.png';
import MainSection from '../../components/MainSection';
import GridWrapper from '../../components/GridWrapper';
import Footer from '../../components/Footer';
import HeroSection from '../../components/HeroSection';
import dedent from 'dedent';
import { useState } from 'react';
import { Button } from '../../../components/button';
import { Text } from '../../../components/text';
import { ColorInput } from '../../../components/collor-picker/color-picker';

export default function ColorPickerPage() {
  const exampleBasic = dedent(`
    import { ColorInput } from '@herca/r-kit/clients';

    export default function Example() {
      return <ColorInput />;
    }
  `);
  const exampleLabel = dedent(`
    import { ColorInput } from '@herca/r-kit/clients';

    export default function Example() {
      return (
        <ColorInput
          label="Input Color"
          placeholder="Choose color"
        />
      );
    }
  `);
  const exampleInitialValue = dedent(`
    import { ColorInput } from '@herca/r-kit/clients';

    export default function Example() {
      const brandColorFromDb = '#F04438';

      return (
        <ColorInput
          label="Brand color"
          placeholder="#2563EB"
          value={brandColorFromDb}
        />
      );
    }
  `);
  const exampleRequired = dedent(`
    import { ColorInput } from '@herca/r-kit/clients';

    export default function Example() {
      return (
        <ColorInput
          label="Input Color"
          placeholder="Choose color"
          hint="Message for hint"
          required
        />
      );
    }
  `);
  const exampleDisabled = dedent(`
    import { ColorInput } from '@herca/r-kit/clients';

    export default function Example() {
      return (
        <ColorInput
          label="Input Color"
          placeholder="Choose color"
          disabled
        />
      );
    }
  `);
  const exampleInvalid = dedent(`
    import { ColorInput } from '@herca/r-kit/clients';

    export default function Example() {
      return (
        <ColorInput
          label="Input Color"
          placeholder="Choose color"
          errorMessages="This field is required."
        />
      );
    }
  `);
  const exampleTooltip = dedent(`
    import { ColorInput } from '@herca/r-kit/clients';

    export default function Example() {
      return (
        <ColorInput
          label="Input Color"
          placeholder="Choose color"
          tooltip="Please change a color"
          hint="Message for hint"
        />
      );
    }
  `);
  const exampleSizes = dedent(`
    import { ColorInput } from '@herca/r-kit/clients';

    export default function Example() {
      return (
        <>
          <ColorInput
            label="Small"
            size="sm"
          />

          <ColorInput
            label="Medium"
            size="md"
          />

          <ColorInput
            label="Large"
            size="lg"
          />
        </>
      );
    }
  `);
  return (
    <>
      <HeroSection
        illust={illust}
        title="Form"
        subtitle="Color Picker"
        description="Memungkinkan user memilih warna melalui panel pemilih maupun dengan memasukkan nilai heksadesimal secara langsung."
      />

      <div className="flex flex-1 flex-col gap-4">
        <GridWrapper>
          <MainSection title="Color picker default" code={exampleBasic}>
            <ColorInput />
          </MainSection>
          <MainSection
            title="Color picker initial value"
            code={exampleInitialValue}
          >
            <ColorInput
              onChange={(e) => console.log(e)}
              placeholder="#2563EB"
              label="Brand color"
              value="#F04438"
            />
          </MainSection>
          <MainSection title="Color picker with label" code={exampleLabel}>
            <ColorInput
              onChange={(e) => console.log(e)}
              placeholder="#2563EB"
              label="Input Color"
            />
          </MainSection>
          <MainSection title="Color picker required" code={exampleRequired}>
            <ColorInput
              onChange={(e) => console.log(e)}
              placeholder="#2563EB"
              required
              hint="Message for hint"
              label="Input Color"
            />
          </MainSection>
          <MainSection title="Color picker disabled" code={exampleDisabled}>
            <ColorInput
              onChange={(e) => console.log(e)}
              placeholder="#2563EB"
              required
              disabled
              hint="Message for hint"
              label="Input Color"
            />
          </MainSection>
          <MainSection title="Color picker invalid" code={exampleInvalid}>
            <ColorInput
              onChange={(e) => console.log(e)}
              placeholder="#2563EB"
              required
              errorMessages="This field is required."
              hint="Message for hint"
              label="Input Color"
            />
          </MainSection>
          <MainSection title="Color picker with tooltip" code={exampleTooltip}>
            <ColorInput
              onChange={(e) => console.log(e)}
              placeholder="#2563EB"
              hint="Message for hint"
              label="Input Color"
              tooltip="Please change a color"
              size="md"
            />
          </MainSection>
          <MainSection title="Color picker size" code={exampleSizes}>
            <ColorInput
              onChange={(e) => console.log(e)}
              placeholder="#2563EB"
              hint="Message for hint"
              label="Input Color"
              tooltip="Please change a color"
              errorMessages="Error validation"
              size="sm"
            />
            <ColorInput
              onChange={(e) => console.log(e)}
              placeholder="#2563EB"
              hint="Message for hint"
              label="Input Color"
              tooltip="Please change a color"
              errorMessages="Error validation"
              size="md"
            />
            <ColorInput
              onChange={(e) => console.log(e)}
              placeholder="#2563EB"
              hint="Message for hint"
              label="Input Color"
              tooltip="Please change a color"
              errorMessages="Error validation"
              size="lg"
            />
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection title="Dikosongkan dari Luar" code={exampleReset}>
            <ResetDemo />
          </MainSection>
        </GridWrapper>

        <Footer
          title="Color Picker"
          backTo="/playground/input-otp"
          backToTitle="Input OTP"
          nextTo="/playground/input-password"
          nextToTitle="Input Password"
        />
      </div>
    </>
  );
}

const exampleReset = dedent(`
  // onChange hanya dipanggil saat pengguna memilih warna,
  // bukan saat value diganti atau dikosongkan dari luar.
  const [warna, setWarna] = useState('#E11D48');

  <ColorInput value={warna} onChange={(c) => setWarna(c.hex)} />
  <Button onClick={() => setWarna('')}>Kosongkan</Button>
`);

function ResetDemo() {
  const [color, setColor] = useState('#E11D48');
  const [changes, setChanges] = useState(0);

  return (
    <div className="flex flex-col items-start gap-3">
      <ColorInput
        label="Warna label"
        placeholder="Pilih warna"
        value={color}
        onChange={(next) => {
          setColor(next.hex);
          setChanges((n) => n + 1);
        }}
      />
      <Text variant="t2" value={`onChange terpanggil: ${changes} kali`} />
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setColor('')}>
          Kosongkan
        </Button>
        <Button variant="outline" onClick={() => setColor('#16A34A')}>
          Ganti ke hijau
        </Button>
      </div>
    </div>
  );
}
