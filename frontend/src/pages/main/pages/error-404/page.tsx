import { PageMeta } from "@/components/shared/page-meta";
import Error404 from ".";

export default function Error404Page() {
  return (
    <>
      <PageMeta
        title="Page Not Found | Restroos"
        description="The requested page could not be found in Restroos."
      />
      <Error404 />
    </>
  );
}
