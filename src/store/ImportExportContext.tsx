import { createContext, ReactNode, useContext } from "react";
import AvailableCategoriesContext from "./AvailableCategoriesContext";
import CategoriesContext from "./CategoriesContext";
import HistoryContext from "./HistoryContext";

type ImportExportContextProps = {
  children: ReactNode;
};

type AvailableCategories = {
  label: string;
  value: string;
  isused: string;
};

type Category = {
  label: string;
  id: string;
  amount: number;
};

type HistoryElement = {
  id: string;
  label: string;
  amount: number;
  type: string;
  dateCreated: string;
  category: string;
};

type ExportData = {
  version: string;
  exportedAt: string;
  availableCategories: AvailableCategories[];
  categories: Category[];
  history: HistoryElement[];
};

type ImportExportContextType = {
  exportData: () => void;
  importData: (data: ExportData) => boolean;
  getExportData: () => ExportData;
};

const ImportExportContext = createContext<ImportExportContextType>({
  exportData: () => {},
  importData: () => false,
  getExportData: () => ({
    version: "1.0",
    exportedAt: "",
    availableCategories: [],
    categories: [],
    history: [],
  }),
});

export function ImportExportContextProvider({
  children,
}: ImportExportContextProps) {
  const { availableCategories, setAvailableCategories } = useContext(
    AvailableCategoriesContext
  );
  const { categories, setCategories } = useContext(CategoriesContext);
  const { history, setHistory } = useContext(HistoryContext);

  function getExportData(): ExportData {
    return {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      availableCategories: JSON.parse(JSON.stringify(availableCategories)),
      categories: JSON.parse(JSON.stringify(categories)),
      history: JSON.parse(JSON.stringify(history)),
    };
  }

  function exportData() {
    const data = getExportData();
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `expense-tracker-data-${
      new Date().toISOString().split("T")[0]
    }.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function validateImportData(data: unknown): data is ExportData {
    if (!data || typeof data !== "object") return false;
    const obj = data as Record<string, unknown>;

    if (typeof obj.version !== "string") return false;
    if (typeof obj.exportedAt !== "string") return false;

    if (!Array.isArray(obj.availableCategories)) return false;
    for (const cat of obj.availableCategories) {
      if (
        typeof cat !== "object" ||
        typeof cat.label !== "string" ||
        typeof cat.value !== "string" ||
        typeof cat.isused !== "string"
      ) {
        return false;
      }
    }

    if (!Array.isArray(obj.categories)) return false;
    for (const cat of obj.categories) {
      if (
        typeof cat !== "object" ||
        typeof cat.label !== "string" ||
        typeof cat.id !== "string" ||
        typeof cat.amount !== "number"
      ) {
        return false;
      }
    }

    if (!Array.isArray(obj.history)) return false;
    for (const item of obj.history) {
      if (
        typeof item !== "object" ||
        typeof item.id !== "string" ||
        typeof item.label !== "string" ||
        typeof item.amount !== "number" ||
        typeof item.type !== "string" ||
        typeof item.dateCreated !== "string" ||
        typeof item.category !== "string"
      ) {
        return false;
      }
    }

    return true;
  }

  function importData(data: ExportData): boolean {
    if (!validateImportData(data)) {
      return false;
    }

    setAvailableCategories(() =>
      JSON.parse(JSON.stringify(data.availableCategories))
    );

    setCategories(JSON.parse(JSON.stringify(data.categories)));

    setHistory(JSON.parse(JSON.stringify(data.history)));

    return true;
  }

  const context = {
    exportData,
    importData,
    getExportData,
  };

  return (
    <ImportExportContext.Provider value={context}>
      {children}
    </ImportExportContext.Provider>
  );
}

export default ImportExportContext;
