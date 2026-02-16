import { Helmet } from 'react-helmet-async';

type Props = { title: string; desc?: string };
export default function PageMeta({ title, desc }: Props) {
  return (
    <Helmet>
      <title>{`Marahb | ${title}`}</title>
      {desc && <meta name="description" content={desc} />}
    </Helmet>
  );
}