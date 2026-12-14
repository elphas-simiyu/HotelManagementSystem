import { site } from '../../utils/site';
export default function Img({ src, alt = '', className = '', ...rest }) {
  return <img src={src || site.fallbackImage} alt={alt} loading="lazy" className={className} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = site.fallbackImage; }} {...rest} />;
}
