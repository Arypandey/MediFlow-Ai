import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/Card';

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('applies variant padding classes', () => {
    render(<Card variant="sm">Small</Card>);
    expect(screen.getByText('Small').closest('.card')).toHaveClass('p-4');

    render(<Card variant="lg">Large</Card>);
    expect(screen.getByText('Large').closest('.card')).toHaveClass('p-8');
  });

  it('applies border by default', () => {
    render(<Card>Default</Card>);
    expect(screen.getByText('Default').closest('.card')).toHaveClass('border-border');
  });

  it('removes border when bordered is false', () => {
    render(<Card bordered={false}>No border</Card>);
    expect(screen.getByText('No border').closest('.card')).not.toHaveClass('border-border');
  });

  it('applies hover shadow when hover is true', () => {
    render(<Card hover>Hoverable</Card>);
    expect(screen.getByText('Hoverable').closest('.card')).toHaveClass('hover:shadow-md');
  });

  it('CardHeader renders children', () => {
    render(
      <Card>
        <CardHeader>Header</CardHeader>
      </Card>
    );
    expect(screen.getByText('Header')).toBeInTheDocument();
  });

  it('CardBody renders children', () => {
    render(
      <Card>
        <CardBody>Body</CardBody>
      </Card>
    );
    expect(screen.getByText('Body')).toBeInTheDocument();
  });

  it('CardFooter renders children', () => {
    render(
      <Card>
        <CardFooter>Footer</CardFooter>
      </Card>
    );
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });
});
