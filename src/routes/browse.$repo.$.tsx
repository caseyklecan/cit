import { createFileRoute } from "@tanstack/react-router";
import { FileViewer } from "#/components/FileViewer";

export const Route = createFileRoute("/browse/$repo/$")({
	component: BrowseRoute,
});

function BrowseRoute() {
	const { repo, _splat } = Route.useParams();
	const path = (_splat ?? "").replace(/^\/+/, "");
	return <FileViewer repo={repo} path={path} />;
}
