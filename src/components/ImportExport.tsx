import { useRef, useState, useContext } from "react";
import {
  Button,
  Group,
  Text,
  Modal,
  Alert,
  Divider,
  Box,
  Badge,
} from "@mantine/core";
import { FiUpload, FiDownload, FiAlertTriangle } from "react-icons/fi";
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
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [pendingImportData, setPendingImportData] = useState<ExportData | null>(null);
  const [importStatus, setImportStatus] = useState<"success" | "error" | null>(null);
  const [importMessage, setImportMessage] = useState("");
  const { exportData, importData } = useContext(ImportExportContext);

  const validateImportData = (data: unknown): data is ExportData => {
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
  };

  const handleExport = () => {
    exportData();
  };

  const handleImportClick = () => {
    setImportStatus(null);
    setImportMessage("");
    setPendingImportData(null);
    setImportModalOpen(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);

        if (!validateImportData(data)) {
          setImportStatus("error");
          setImportMessage("文件格式不正确：缺少必需的字段或数据类型错误。请确保选择的是本应用导出的 JSON 文件。");
          return;
        }

        setPendingImportData(data);
        setImportModalOpen(false);
        setConfirmModalOpen(true);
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

  const handleConfirmImport = () => {
    if (!pendingImportData) return;

    const success = importData(pendingImportData);

    if (success) {
      setImportStatus("success");
      setImportMessage(
        `数据导入成功！导入了 ${pendingImportData.categories.length} 个分类、${pendingImportData.history.length} 条交易记录。`
      );
    } else {
      setImportStatus("error");
      setImportMessage("数据格式不正确，请确保导入的是有效的导出文件。");
    }

    setConfirmModalOpen(false);
    setPendingImportData(null);
  };

  const handleCancelImport = () => {
    setConfirmModalOpen(false);
    setPendingImportData(null);
  };

  const handleCloseImportModal = () => {
    setImportModalOpen(false);
    setImportStatus(null);
    setImportMessage("");
  };

  const formatDate = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleString("zh-CN");
    } catch {
      return isoString;
    }
  };

  const getFileSummary = (data: ExportData) => {
    const budget = data.categories.find((c) => c.label === "Budget");
    const expenseCategories = data.categories.filter((c) => c.label !== "Budget");

    return {
      exportedAt: formatDate(data.exportedAt),
      budgetAmount: budget?.amount ?? 0,
      categoryCount: expenseCategories.length,
      historyCount: data.history.length,
      availableCategoryCount: data.availableCategories.length,
    };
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
        onClose={handleCloseImportModal}
        title="导入数据"
        size="md"
      >
        <Text mb="md">
          选择之前导出的 JSON 文件来恢复数据。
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

      <Modal
        opened={confirmModalOpen}
        onClose={handleCancelImport}
        title="确认导入数据"
        size="md"
      >
        <Alert color="orange" icon={<FiAlertTriangle />} mb="md">
          <Text weight={600}>警告：导入将覆盖当前所有数据！</Text>
          <Text size="sm" mt="xs">
            当前的预算、支出记录和分类都将被文件中的数据替换。此操作不可撤销。
          </Text>
        </Alert>

        {pendingImportData && (
          <Box>
            <Text size="sm" weight={600} mb="xs">
              文件内容摘要：
            </Text>

            {(() => {
              const summary = getFileSummary(pendingImportData);
              return (
                <>
                  <Group mb="xs">
                    <Badge color="gray">导出时间</Badge>
                    <Text size="sm">{summary.exportedAt}</Text>
                  </Group>
                  <Group mb="xs">
                    <Badge color="green">预算金额</Badge>
                    <Text size="sm">${summary.budgetAmount.toLocaleString()}</Text>
                  </Group>
                  <Group mb="xs">
                    <Badge color="blue">支出分类</Badge>
                    <Text size="sm">{summary.categoryCount} 个</Text>
                  </Group>
                  <Group mb="xs">
                    <Badge color="violet">交易记录</Badge>
                    <Text size="sm">{summary.historyCount} 条</Text>
                  </Group>
                </>
              );
            })()}
          </Box>
        )}

        <Divider my="md" />

        <Text size="sm" weight={600} mb="md" color="red">
          确定要继续导入吗？
        </Text>

        <Group position="right">
          <Button variant="default" onClick={handleCancelImport}>
            取消
          </Button>
          <Button color="red" onClick={handleConfirmImport}>
            确认导入并覆盖
          </Button>
        </Group>
      </Modal>
    </>
  );
};

export default ImportExport;
