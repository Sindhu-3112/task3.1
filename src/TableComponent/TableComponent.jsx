import { useEffect, useState } from "react";
import { Table, Input, Spin, Button, Dropdown, Menu, Checkbox, Modal } from "antd";
import { SettingOutlined, DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
import "./TableComponent.css";

const { Search } = Input;
const LOCAL_STORAGE_KEY = "table_preferences";

const TableComponent = () => {
  const [data, setData] = useState([]);
  const [viewFullData, setViewFullData] = useState([]);
 const [selectedFullData, setSelectedFullData] = useState(null);
 const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [visibleColumns, setVisibleColumns] = useState({
    sNo: true,
    fullName: true,
    email: true,
    age: true,
    gender: true,
    company: true,
    city: true,
    action: true,
  });
  const [tableState, setTableState] = useState({
    filters: {},
    sortOrder: null,
    sortField: null,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);


  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("https://dummyjson.com/users");
      const dataJson = await res.json();
      const users = dataJson.users.map((user, index) => ({
        key: user.id,
        sNo: index + 1,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email,
        age: user.age,
        gender: user.gender,
        company: user.company.name,
        city: user.address.city,
      }));
      setData(users);
      setFilteredData(users);
      setViewFullData(dataJson.users); 
    } catch (error) {
      console.error("Error fetching data", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.filters) setTableState(parsed);
      if (parsed.visibleColumns) setVisibleColumns(parsed.visibleColumns);
    }
  }, []);

  const genderFilters = [
    { text: "Male", value: "male" },
    { text: "Female", value: "female" },
  ];

  const ageFilters = [
    { text: "18-25", value: "18-25" },
    { text: "26-35", value: "26-35" },
    { text: "36-50", value: "36-50" },
    { text: "50+", value: "50+" },
  ];

  const handleSearch = (value) => {
    const filtered = data.filter(
      (item) =>
        item.fullName.toLowerCase().includes(value.toLowerCase()) ||
        item.email.toLowerCase().includes(value.toLowerCase()) ||
        item.age.toString().includes(value) ||
        item.gender.toLowerCase().includes(value.toLowerCase()) ||
        item.company.toLowerCase().includes(value.toLowerCase()) ||
        item.city.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredData(filtered);
    setCurrentPage(1);
  };

  const handleView = (record) => {
 
  const fullData = viewFullData.find((user) => user.id === record.key);
  setSelectedFullData(fullData);
  setIsModalOpen(true);
};


  const handleEdit = (record) => {
   
  };

  const handleDelete = (key) => {
    const updatedData = data.filter((item) => item.key !== key);
    setData(updatedData);
    setFilteredData(updatedData);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const columns = [
    visibleColumns.sNo && { title: "S.No", dataIndex: "sNo", key: "sNo" },
    visibleColumns.fullName && {
      title: "Full Name",
      dataIndex: "fullName",
      key: "fullName",
      sorter: (a, b) => a.fullName.localeCompare(b.fullName),
      sortOrder: tableState.sortField === "fullName" ? tableState.sortOrder : null,
    },
    visibleColumns.email && { title: "Email", dataIndex: "email", key: "email" },
    visibleColumns.age && {
      title: "Age",
      dataIndex: "age",
      key: "age",
      sorter: (a, b) => a.age - b.age,
      sortOrder: tableState.sortField === "age" ? tableState.sortOrder : null,
      filters: ageFilters,
      filteredValue: tableState.filters.age || null,
      onFilter: (value, record) => {
        const age = record.age;
        switch (value) {
          case "18-25":
            return age >= 18 && age <= 25;
          case "26-35":
            return age >= 26 && age <= 35;
          case "36-50":
            return age >= 36 && age <= 50;
          case "50+":
            return age > 50;
          default:
            return true;
        }
      },
    },
    visibleColumns.gender && {
      title: "Gender",
      dataIndex: "gender",
      key: "gender",
      sorter: (a, b) => a.gender.localeCompare(b.gender),
      sortOrder: tableState.sortField === "gender" ? tableState.sortOrder : null,
      filters: genderFilters,
      filteredValue: tableState.filters.gender || null,
      onFilter: (value, record) => record.gender === value,
    },
    visibleColumns.company && {
      title: "Company",
      dataIndex: "company",
      key: "company",
      sorter: (a, b) => a.company.localeCompare(b.company),
      sortOrder: tableState.sortField === "company" ? tableState.sortOrder : null,
    },
    visibleColumns.city && { title: "City", dataIndex: "city", key: "city" },
    visibleColumns.action && {
  title: "Action",
  key: "action",
  render: (_, record) => (
    <div style={{ display: "flex", gap: "8px" }}>
      <Button type="link" onClick={() => handleView(record)} style={{ padding: 0 }}>
        <EyeOutlined />
      </Button>
      {/* <Button type="link" onClick={() => handleEdit(record)} style={{ padding: 0 }}>
        <EditOutlined />
      </Button> */}
      <Button type="link" danger onClick={() => handleDelete(record.key)} style={{ padding: 0 }}>
        <DeleteOutlined />
      </Button>
    </div>
  ),
},

  ].filter(Boolean);

  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedKeys) => setSelectedRowKeys(selectedKeys),
  };

  const exportToCSV = () => {
    const selectedData = filteredData.filter((item) => selectedRowKeys.includes(item.key));
    if (selectedData.length === 0) return;

    const header = Object.keys(selectedData[0]).filter((key) => key !== "key");
    const csvRows = [
      header.join(","),
      ...selectedData.map((row) =>
        header.map((fieldName) => `"${row[fieldName]}"`).join(",")
      ),
    ];
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "selected_users.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleTableChange = (pagination, filters, sorter) => {
    const newState = {
      filters,
      sortOrder: sorter.order || null,
      sortField: sorter.field || null,
      visibleColumns,
    };
    setTableState(newState);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newState));
  };

  const columnMenu = (
    <Menu>
      {Object.keys(visibleColumns).map((colKey) => (
        <Menu.Item key={colKey}>
          <Checkbox
            checked={visibleColumns[colKey]}
            onChange={(e) => {
              const updated = { ...visibleColumns, [colKey]: e.target.checked };
              setVisibleColumns(updated);
              const updatedState = { ...tableState, visibleColumns: updated };
              localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedState));
            }}
          >
            {colKey.charAt(0).toUpperCase() + colKey.slice(1)}
          </Checkbox>
        </Menu.Item>
      ))}
    </Menu>
  );

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 15 }}>
        <Search
          placeholder="Search name, email, age, gender, company, or city"
          allowClear
          style={{ width: 400 }}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <Button onClick={exportToCSV} type="primary">
          Export CSV
        </Button>
        <Dropdown overlay={columnMenu} placement="bottomLeft">
          <Button icon={<SettingOutlined />}>Columns</Button>
        </Dropdown>
      </div>

      {loading ? (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "70vh",
          }}
        >
          <Spin size="large" />
        </div>
      ) : (
        <Table
          columns={columns}
          dataSource={filteredData}
          rowSelection={rowSelection}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: filteredData.length,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"],
            onChange: (page, pageSize) => {
              setCurrentPage(page);
              setPageSize(pageSize);
            },
          }}
          onChange={handleTableChange}
        />
      )}

    
     <Modal
  title="User Details"
  open={isModalOpen}
  onCancel={handleCancel}
  footer={null}
  width={800}
>
  {selectedFullData ? (
    Object.keys(selectedFullData).map((key) => (
      <p key={key}>
        <strong>{key}:</strong>{" "}
        {typeof selectedFullData[key] === "object"
          ? JSON.stringify(selectedFullData[key], null, 2)
          : selectedFullData[key]}
      </p>
    ))
  ) : (
    <p>Loading...</p>
  )}
</Modal>


    </div>
  );
};

export default TableComponent;
