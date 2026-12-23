import { environment } from 'src/environments/environment';
import { ImageUrlPipe } from './image-url.pipe';

describe('ImageUrlPipe', () => {
  const pipe = new ImageUrlPipe();

  it('returns local assets paths unchanged', () => {
    expect(pipe.transform('assets/images/img_tshirt.svg')).toBe('assets/images/img_tshirt.svg');
  });

  it('returns absolute urls unchanged', () => {
    expect(pipe.transform('https://cdn.example.com/item.jpg')).toBe('https://cdn.example.com/item.jpg');
  });

  it('prepends environment apiUrl for backend relative paths', () => {
    expect(pipe.transform('images/tshirt/a.jpg')).toBe(`${environment.apiUrl}images/tshirt/a.jpg`);
  });

  it('returns empty string for null or undefined', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
