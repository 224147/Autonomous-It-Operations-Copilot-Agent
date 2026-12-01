function PageHeader({
  title,
  desc,
  eyebrow = "WORKSPACE",
}: {
  title: string;
  desc: string;
  eyebrow?: string;
}) {
  return (
    <div className="pagehead">
      <div>
        <small className="eyebrow">{eyebrow}</small>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
    </div>
  );
}
export default PageHeader;