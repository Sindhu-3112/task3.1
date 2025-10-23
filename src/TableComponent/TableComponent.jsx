import { useEffect, useState } from "react";
import { Table, Input, Spin, Button } from "antd";
import "./TableComponent.css"

const { Search } = Input;

const TableComponent = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
//   const [columns, setColumns] = useState([]);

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

    //   if(users.length > 0) {
    //     const dynamicColumns = Object.key(users[0]).map((key) => {
    //         let column = {
    //             title:key.charAt(0).toUpperCase() + key.slice(1),
    //             dataIndex:key,
    //             key:key,
    //         };
            
    //         return column;
    //     })
    //     setColumns (dynamicColumns);
    //   }
    } catch (error) {
      console.error("Error fetching data", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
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
        item.age.toString().includes(value) ||
        item.gender.toLowerCase().includes(value.toLowerCase()) ||
        item.company.toLowerCase().includes(value.toLowerCase()) ||
        item.city.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredData(filtered);
    setCurrentPage(1);
  };


  const columns = [
    { title: "S.No", dataIndex: "sNo", key: "sNo" },
    { title: "Full Name", dataIndex: "fullName", key: "fullName", sorter: (a, b) => a.fullName.localeCompare(b.fullName) },
    { title: "Email", dataIndex: "email", key: "email" },
    {
      title: "Age",
      dataIndex: "age",
      key: "age",
      sorter: (a, b) => a.age - b.age,
      filters: ageFilters,
      onFilter: (value, record) => {
        const age = record.age;
        switch (value) {
          case "18-25": return age >= 18 && age <= 25;
          case "26-35": return age >= 26 && age <= 35;
          case "36-50": return age >= 36 && age <= 50;
          case "50+": return age > 50;
          default: return true;
        }
      },
    },
    {
      title: "Gender",
      dataIndex: "gender",
      key: "gender",
      filters: genderFilters,
      onFilter: (value, record) => record.gender === value,
      sorter: (a, b) => a.gender.localeCompare(b.gender),
    },
    { title: "Company", dataIndex: "company", key: "company", sorter: (a, b) => a.company.localeCompare(b.company) },
    { title: "City", dataIndex: "city", key: "city" },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedKeys) => setSelectedRowKeys(selectedKeys),
  };


  const exportToCSV = () => {
    const selectedData = filteredData.filter((item) => selectedRowKeys.includes(item.key));
    if (selectedData.length === 0) return;

    const header = Object.keys(selectedData[0]).filter(key => key !== "key"); 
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

  return (
    <div style={{ padding: 20 }}>
      <Search
        placeholder="Search name, age, gender, company or city"
        allowClear
        style={{ width: 400, marginBottom: 20 }}
        onChange={(e) => handleSearch(e.target.value)}
      />

      <Button
        type="primary"
        onClick={exportToCSV}
        // disabled={selectedRowKeys.length === 0}
        style={{ marginBottom: 10, marginLeft:5 }}
      >
        Export CSV
      </Button>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "70vh" }}>
          <Spin size="large" />
        </div>
      ) : (
        <Table
          columns={columns}
          dataSource={filteredData}
          rowSelection={rowSelection}
          rowClassName={() => "hover-row"}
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
        />
      )}

  
     
    </div>
  );
};

export default TableComponent;
