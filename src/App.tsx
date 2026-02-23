import { useEffect, useRef, useState } from "react";
import "primereact/resources/themes/saga-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import "./App.css";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { OverlayPanel } from "primereact/overlaypanel";

interface Artwork {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string | null;
  date_start: number;
  date_end: number;
}

function App() {
  const [artworkList, setArtworkList] = useState<Artwork[]>([]);
  const [selectedId, setSelectedId] = useState<Set<number>>(new Set());
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const overlayRef = useRef<OverlayPanel>(null);
  const [selectedCount, setSelectedCount] = useState<number | undefined>(
    undefined,
  );
  const [deselectedId, setDeselectedId] = useState<Set<number>>(new Set());
  const [pendingGlobalCount, setPendingGlobalCount] = useState<number>(0);
  const globalCount = selectedId.size + pendingGlobalCount;
  const limit = 12;

  const fetchData = async (currentPage: number) => {
    try {
      const response = await fetch(
        `https://api.artic.edu/api/v1/artworks?page=${currentPage}`,
      );
      const data = await response.json();

      setTotalRecords(data.pagination.total);

      const requiredData: Artwork[] = data.data.map((item: any) => ({
        id: item.id,
        title: item.title,
        place_of_origin: item.place_of_origin,
        artist_display: item.artist_display,
        inscriptions: item.inscriptions ? item.inscriptions : "N/A",
        date_start: item.date_start,
        date_end: item.date_end,
      }));
      setArtworkList(requiredData);
    } catch {
      console.error("Failed to fetch data");
    }
  };

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage]);

  useEffect(() => {
    if (pendingGlobalCount > 0 && artworkList.length > 0) {
      const newRowsToSelect = artworkList.filter(
        (item) => !selectedId.has(item.id) && !deselectedId.has(item.id),
      );
      const amountToTake = Math.min(pendingGlobalCount, newRowsToSelect.length);

      if (amountToTake > 0) {
        const newId = newRowsToSelect.slice(0, amountToTake).map((a) => a.id);
        setSelectedId((prev) => {
          const next = new Set(prev);
          newId.forEach((id) => next.add(id));
          return next;
        });
      }

      setPendingGlobalCount((prevCount) =>
        Math.max(0, prevCount - amountToTake),
      );
    }
  }, [artworkList, deselectedId]);

  const headerTemplate = () => {
    return (
      <div>
        <button type="button" onClick={(e) => overlayRef.current?.toggle(e)}>
          <i className="pi pi-chevron-down" />
        </button>
        <OverlayPanel ref={overlayRef}>
          <div>
            <h4>Select Multiple Rows</h4>
            <p>Enter no of rows to select across all pages</p>
            <input
              type="number"
              style={{ marginRight: "10px", outline: "none" }}
              value={selectedCount}
              onChange={(e) => setSelectedCount(Number(e.target.value))}
              placeholder="eg 20"
            />
            <button
              type="button"
              onClick={() => {
                setDeselectedId(new Set());
                if (!selectedCount || selectedCount <= 0) return;
                const updatedSelectedIds = new Set<number>();

                artworkList
                  .slice(0, Math.min(selectedCount, artworkList.length))
                  .forEach((item) => updatedSelectedIds.add(item.id));
                const pendingCount = selectedCount - updatedSelectedIds.size;
                setPendingGlobalCount(pendingCount);
                setSelectedCount(undefined);
                setSelectedId(updatedSelectedIds);

                overlayRef.current?.hide();
              }}
            >
              Submit
            </button>
          </div>
        </OverlayPanel>
      </div>
    );
  };

  const startIndex = (currentPage - 1) * limit + 1;
  const endIndex = Math.min(currentPage * limit, totalRecords);

  return (
    <div>
      <p>Selected: {globalCount} rows</p>
      <DataTable
        value={artworkList}
        selectionMode={"multiple"}
        selection={artworkList.filter((art) => selectedId.has(art.id))}
        onSelectionChange={(e) => {
          const newSet = new Set<number>(selectedId);
          const newDeselected = new Set(deselectedId);

          const incommingId = new Set((e.value as Artwork[]).map((a) => a.id));

          artworkList.forEach((art) => {
            if (incommingId.has(art.id)) {
              newSet.add(art.id);
              newDeselected.delete(art.id);
            } else {
              if (newSet.has(art.id)) newSet.delete(art.id);
              newDeselected.add(art.id);
            }
          });
          setSelectedId(newSet);
          setDeselectedId(newDeselected);
        }}
        rows={limit}
        dataKey="id"
        paginator
        paginatorLeft={
          <div>
            Showing {startIndex} to {endIndex} of {totalRecords} entries
          </div>
        }
        paginatorTemplate={{
          layout: "PrevPageLink PageLinks NextPageLink",
          PrevPageLink: (options) => {
            return (
              <button
                onClick={options.onClick}
                disabled={options.disabled}
                className="p-paginator-next"
              >
                Previous
              </button>
            );
          },
          NextPageLink: (options) => {
            return (
              <button
                onClick={options.onClick}
                disabled={options.disabled}
                className="p-paginator-next"
              >
                Next
              </button>
            );
          },
        }}
        lazy
        totalRecords={totalRecords}
        first={(currentPage - 1) * limit}
        onPage={(e) => {
          if (e.page !== undefined) {
            setCurrentPage(e.page + 1);
          }
        }}
      >
        <Column selectionMode="multiple" header={headerTemplate}></Column>
        <Column field="title" header="TITLE" />
        <Column field="place_of_origin" header="PLACE OF ORIGIN"></Column>
        <Column field="artist_display" header="ARTIST DISPLAY"></Column>
        <Column field="inscriptions" header="INSCRIPTIONS"></Column>
        <Column field="date_start" header="START DATE"></Column>
        <Column field="date_end" header="END DATE"></Column>
      </DataTable>
    </div>
  );
}

export default App;
