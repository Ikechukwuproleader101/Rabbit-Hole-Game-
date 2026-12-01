import { assets } from '../assets';

type RabbitProps = {
  visible: boolean;
  className?: string | undefined;
};

export const Rabbit = ({ visible, className = '' }: RabbitProps) => {
  return (
    <div
      className={`relative w-full h-full pointer-events-none select-none ${className}`}
    >
      <img
        src={assets.rabbitInvisible}
        alt={visible ? '' : 'Faded rabbit'}
        draggable={false}
        className={`absolute inset-0 w-full h-full max-w-none object-contain transition-opacity duration-150 ${
          visible ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <img
        src={assets.rabbitVisible}
        alt={visible ? 'Visible rabbit' : ''}
        draggable={false}
        className={`absolute inset-0 w-full h-full max-w-none object-contain transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
