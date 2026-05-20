import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListResourcesRequestSchema,
  ListResourceTemplatesRequestSchema,
  ReadResourceRequestSchema,
  ErrorCode,
  McpError
} from "@modelcontextprotocol/sdk/types.js";

// 1. Khởi tạo MCP Server và khai báo capabilities (Khả năng cung cấp Resources)
const server = new Server(
  {
    name: "DataResourceServer",
    version: "1.0.0"
  },
  {
    capabilities: {
      resources: {} // Bật tính năng Resources
    }
  }
);

// 1: KHAI BÁO DANH MỤC (Cho AI biết chúng ta có gì)

// Khai báo Static Resources (Tài nguyên cố định)
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: "system://info",
        name: "System Information",
        description: "Thông tin cơ bản về hệ thống máy chủ (Read-only)",
        mimeType: "application/json"
      }
    ]
  };
});

// Khai báo URI Templates cho Dynamic Resources (Khuôn mẫu dữ liệu động)
server.setRequestHandler(ListResourceTemplatesRequestSchema, async () => {
  return {
    resourceTemplates: [
      {
        uriTemplate: "users://{userId}/profile", // {userId} là biến động
        name: "User Profile Database",
        description: "Truy xuất thông tin chi tiết của một người dùng dựa vào ID",
        mimeType: "application/json"
      }
    ]
  };
});

// 2: READ HANDLER (Logic thực sự để đọc và trả về dữ liệu)

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  // AI sẽ gửi cho chúng ta một chuỗi URI cần đọc (Ví dụ: "system://info" hoặc "users://1/profile")
  const requestedUri = request.params.uri;

  // Xử lý 1: Nếu AI đòi đọc Static Resource
  if (requestedUri === "system://info") {
    const sysInfo = {
      os: "Ubuntu 22.04",
      status: "Healthy",
      uptime: Math.floor(Date.now() / 1000) // Unix timestamp as fallback
    };
    return {
      contents: [{
        uri: requestedUri,
        mimeType: "application/json",
        text: JSON.stringify(sysInfo, null, 2)
      }]
    };
  }

  // Xử lý 2: Nếu AI đòi đọc Dynamic Resource (Cần bóc tách chuỗi URI)
  const userMatch = requestedUri.match(/^users:\/\/([^/]+)\/profile$/);
  
  if (userMatch) {
    const userId = userMatch[1]; // Lấy ra ID từ Regex (ví dụ "1" hoặc "2")
    
    // Giả lập truy vấn Database thực tế
    const mockDatabase: Record<string, any> = {
      "1": { id: 1, name: "Nguyễn Văn A", role: "Admin", email: "a@gmail.com" },
      "2": { id: 2, name: "Trần Thị B", role: "User", email: "b@gmail.com" }
    };

    const user = mockDatabase[userId];
    
    // Nếu tìm không thấy dữ liệu, ném lỗi MCP chuẩn
    if (!user) {
      throw new McpError(ErrorCode.InvalidRequest, `Không tìm thấy User với ID: ${userId}`);
    }

    // Trả kết quả về cho AI
    return {
      contents: [{
        uri: requestedUri,
        mimeType: "application/json",
        text: JSON.stringify(user, null, 2)
      }]
    };
  }

  // Xử lý 3: AI yêu cầu một URI không tồn tại trong hệ thống
  throw new McpError(ErrorCode.InvalidRequest, `URI Không được hỗ trợ: ${requestedUri}`);
});

// 3: KHỞI ĐỘNG SERVER (Giao tiếp qua Standard I/O)
async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("✅ Resource Server đang chạy! AI có thể bắt đầu tra cứu.");
}

run().catch(console.error);