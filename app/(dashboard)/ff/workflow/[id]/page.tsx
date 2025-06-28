export default function Page({ params: { id } }: { params: { id: string } }) {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Workflow Details for ID: {id}</h1>
      {/* Add your workflow details and components here */}
      <p>Details for workflow with ID: {id} will be displayed here.</p>
    </div>
  );
}
