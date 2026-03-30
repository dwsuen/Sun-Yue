declare module 'dom-to-image-more' {
  export function toPng(node: Node, options?: {
    quality?: number;
    scale?: number;
    bgcolor?: string;
    width?: number;
    height?: number;
    style?: Record<string, string>;
    filter?: (node: Node) => boolean;
  }): Promise<string>;
  
  export function toJpeg(node: Node, options?: {
    quality?: number;
    scale?: number;
    bgcolor?: string;
    width?: number;
    height?: number;
  }): Promise<string>;
  
  export function toSvg(node: Node, options?: {
    bgcolor?: string;
    width?: number;
    height?: number;
  }): Promise<string>;
  
  export function toBlob(node: Node, options?: {
    quality?: number;
    scale?: number;
    bgcolor?: string;
    width?: number;
    height?: number;
  }): Promise<Blob>;
}
