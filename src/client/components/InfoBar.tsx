import { WoodButton } from './WoodButton';

type InfoBarProps = {
  text: string;
  onTwistClick?: (() => void) | undefined;
  twistDisabled?: boolean | undefined;
  className?: string | undefined;
};

export const InfoBar = ({
  text,
  onTwistClick,
  twistDisabled = false,
  className = '',
}: InfoBarProps) => {
  return (
    <div
      className={`w-[90.5%] mx-auto relative flex flex-col items-center pb-[15px] ${className}`}
    >
      {/* Beige panel matching Info bar 1.png (#f2e1ca, 380x66 proportion) */}
      <div className="w-full min-h-[66px] bg-[var(--panel)] px-4 pt-2.5 pb-5 flex items-center justify-center text-center">
        <p className="m-0 text-[15px] leading-snug font-medium text-[var(--text-dark)]">
          {text}
        </p>
      </div>

      {/* Real <button> centered over bottom border using rustic wooden plank style */}
      <WoodButton
        label="TWIST"
        ariaLabel="Twist"
        onClick={onTwistClick}
        disabled={twistDisabled}
        interactive={Boolean(onTwistClick)}
        className="-mt-[22px]"
        svgClassName="w-[126px] h-[39px]"
      />
    </div>
  );
};
