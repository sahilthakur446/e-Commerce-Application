import { Pipe, PipeTransform } from '@angular/core';
import { environment } from 'src/environments/environment';

@Pipe({
  name: 'imageUrl'
})
export class ImageUrlPipe implements PipeTransform {
  transform(path: string | null | undefined): string {
    if (!path) {
      return '';
    }
    if (
      path.startsWith('assets/') ||
      path.startsWith('http://') ||
      path.startsWith('https://') ||
      path.startsWith('data:')
    ) {
      return path;
    }
    return `${environment.apiUrl}${path}`;
  }
}
