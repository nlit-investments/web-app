import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

describe('Button component', () => {
  it('renders with default props', () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole('button', { name: /click me/i });
    expect(button).toBeDefined();
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveProperty('disabled', false);
  });

  it('renders with custom className merged with variants', () => {
    render(<Button className="custom-class">Test</Button>);
    const button = screen.getByRole('button', { name: /test/i });
    expect(button.className).toContain('custom-class');
    expect(button.className).toContain(
      buttonVariants({ variant: 'default', size: 'default' })
    );
  });

  it('applies variant classes correctly', () => {
    const { rerender } = render(<Button variant="destructive">Danger</Button>);
    let button = screen.getByRole('button', { name: /danger/i });
    const destructiveClasses = buttonVariants({ variant: 'destructive' });
    destructiveClasses.split(' ').forEach((cls) => {
      if (cls) expect(button.className).toContain(cls.replace(/^!/, ''));
    });

    rerender(<Button variant="outline">Outline</Button>);
    button = screen.getByRole('button', { name: /outline/i });
    expect(button.className).toContain(
      cn(buttonVariants({ variant: 'outline' }))
    );
  });

  it('applies size classes correctly', () => {
    const { rerender } = render(<Button size="sm">Small</Button>);
    let button = screen.getByRole('button', { name: /small/i });
    expect(button.className).toContain(cn(buttonVariants({ size: 'sm' })));

    rerender(<Button size="lg">Large</Button>);
    button = screen.getByRole('button', { name: /large/i });
    expect(button.className).toContain(cn(buttonVariants({ size: 'lg' })));
  });

  it('handles disabled state', () => {
    render(<Button disabled>Disabled</Button>);
    const button = screen.getByRole('button', { name: /disabled/i });
    expect(button).toBeDisabled();
    expect(button.className).toContain('disabled:pointer-events-none');
    expect(button.className).toContain('disabled:opacity-50');
  });

  it('handles isLoading state with spinner and disables click', () => {
    const handleClick = vi.fn();
    render(
      <Button isLoading onClick={handleClick}>
        Submit
      </Button>
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button.textContent).toContain('Submit');
    const svg = button.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.classList.contains('animate-spin')).toBe(true);

    fireEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('calls onClick handler when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Clickable</Button>);
    const button = screen.getByRole('button', { name: /clickable/i });
    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('supports asChild rendering via Slot', () => {
    render(
      <Button asChild variant="ghost">
        <a href="/about">Go to About</a>
      </Button>
    );
    const link = screen.getByRole('link', { name: /go to about/i });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/about');
    expect(link.className).toContain(
      cn(buttonVariants({ variant: 'ghost', size: 'default' }))
    );
  });

  it('exposes buttonVariants for composition', () => {
    expect(typeof buttonVariants).toBe('function');
    const classes = buttonVariants({ variant: 'link', size: 'icon' });
    expect(classes).toContain('text-primary');
    expect(classes).toContain('h-10');
    expect(classes).toContain('w-10');
  });
});
