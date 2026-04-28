import { useRef, useState, useContext } from "react";
import { Button, Group, Text, Modal, Alert } from "@mantine/core";
import { FiUpload, FiDownload } from "react-icons/fi";
import ImportExportContext from "../store/ImportExportContext";

type ExportData = {
  version: string;
  exportedAt: string;
  availableCategories: Array<{
    label: string;
    value: string;
    isused: string;
  }>;
  categories: Array<{
    label: string;
    id: string;
    amount: number;
  }>;
  history: Array<{
    id: string;
    label: string;
    amount: number;
    type: string;
    dateCreated: string;
    category: string;
  }>;
};

const ImportExport = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importStatus, setImportStatus] = useState<"success" | "error" | null>(null);
  const [importMessage, setImportMessage] = useState("");
  const { exportData, importData } = useContext(ImportExportContext);

  const handleExport = () => {
    exportData();
  };

  const handleImportClick = () => {
    setImportStatus(null);
    setImportMessage("");
    setImportModalOpen(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data: ExportData = JSON.parse(content);

        const success = importData(data);

        if (success) {
          setImportStatus("success");
          setImportMessage(
            `数据导入成功！导入了 ${data.categories.length} 个分类、${data.history.length} 条交易记录。`
          );
        } else {
          setImportStatus("error");
          setImportMessage("数据格式不正确，请确保导入的是有效的导出文件。");
        }
      } catch (error) {
        setImportStatus("error");
        setImportMessage("解析文件失败，请确保选择的是有效的 JSON 文件。");
      }
    };
    reader.readAsText(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCloseModal = () => {
    setImportModalOpen(false);
    setImportStatus(null);
    setImportMessage("");
  };

  return (
    <>
      <Group direction="column" grow>
        <Button
          leftIcon={<FiDownload />}
          color="blue"
          size="md"
          onClick={handleExport}
        >
          导出数据
        </Button>
        <Button
          leftIcon={<FiUpload />}
          color="green"
          size="md"
          onClick={handleImportClick}
        >
          导入数据
        </Button>
      </Group>

      <Modal
        opened={importModalOpen}
        onClose={handleCloseModal}
        title="导入数据"
        size="md"
      >
        <Text mb="md">
          选择之前导出的 JSON 文件来恢复数据。导入将覆盖当前所有数据。
        </Text>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".json,application/json"
          style={{ display: "none" }}
        />

        <Button
          fullWidth
          onClick={() => fileInputRef.current?.click()}
          mb="md"
        >
          选择文件
        </Button>

        {importStatus === "success" && (
          <Alert color="green" title="导入成功">
            {importMessage}
          </Alert>
        )}

        {importStatus === "error" && (
          <Alert color="red" title="导入失败">
            {importMessage}
          </Alert>
        )}
      </Modal>
    </>
  );
};

export default ImportExport;
