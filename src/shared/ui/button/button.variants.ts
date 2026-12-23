import { cva, type VariantProps } from 'class-variance-authority'

/**
 * Button styles. Primary is an outline, never a solid fill.
 * Built on the existing `.btn` classes in app/styles/style.css.
 */
export const buttonVariants = cva('btn', {
  variants: {
    variant: {
      primary: 'p',
      secondary: '',
      danger: 'd',
    },
    size: {
      default: '',
      small: 's',
    },
  },
  defaultVariants: { variant: 'secondary', size: 'default' },
})

export type ButtonVariants = VariantProps<typeof buttonVariants>
