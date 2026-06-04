import React from 'react';
import { Card, Row, Col, Badge, Progress, Tag, Statistic, Alert, Typography, Space, Divider, Tooltip } from 'antd';
import {
  ToolOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  DashboardOutlined,
  InboxOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { productionLines, workOrders } from '../mock/data';

const { Title, Text } = Typography;

// 状态颜色配置
const statusConfig = {
  running: { color: '#52c41a', text: '运行中', icon: <CheckCircleOutlined /> },
  stopped: { color: '#d9d9d9', text: '停机', icon: <CloseCircleOutlined /> },
  maintenance: { color: '#ff4d4f', text: '维修中', icon: <ToolOutlined /> },
};

const Dashboard = () => {
  // 计算统计数据
  const runningLines = productionLines.filter(l => l.status === 'running').length;
  const totalCompleted = productionLines.reduce((sum, l) => sum + l.completedQty, 0);
  const totalScrap = productionLines.reduce((sum, l) => sum + l.scrapQty, 0);
  const activeOrders = workOrders.filter(o => o.status === 'in_production');
  const avgCompletion = activeOrders.length > 0
    ? Math.round(activeOrders.reduce((sum, o) => sum + (o.completedQty / o.plannedQty * 100), 0) / activeOrders.length)
    : 0;

  return (
    <div>
      <Title level={4} style={{ marginBottom: 20 }}>
        <DashboardOutlined /> 产线总览看板
      </Title>

      {/* 顶部统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <Statistic
              title={<span style={{ color: 'rgba(255,255,255,0.85)' }}>运行中产线</span>}
              value={runningLines}
              suffix={`/ ${productionLines.length}`}
              valueStyle={{ color: '#fff', fontSize: 28 }}
              prefix={<ToolOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
            <Statistic
              title={<span style={{ color: 'rgba(255,255,255,0.85)' }}>今日总产量</span>}
              value={totalCompleted}
              suffix="只"
              valueStyle={{ color: '#fff', fontSize: 28 }}
              prefix={<InboxOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
            <Statistic
              title={<span style={{ color: 'rgba(255,255,255,0.85)' }}>今日不良数</span>}
              value={totalScrap}
              suffix="只"
              valueStyle={{ color: '#fff', fontSize: 28 }}
              prefix={<WarningOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)' }}>
            <Statistic
              title={<span style={{ color: 'rgba(255,255,255,0.85)' }}>工单完成率</span>}
              value={avgCompletion}
              suffix="%"
              valueStyle={{ color: '#fff', fontSize: 28 }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 产线卡片 */}
      <Row gutter={[16, 16]}>
        {productionLines.map(line => {
          const statusInfo = statusConfig[line.status];
          const progressPercent = line.plannedQty > 0
            ? Math.round((line.completedQty / line.plannedQty) * 100)
            : 0;

          return (
            <Col span={12} key={line.id}>
              <Card
                title={
                  <Space>
                    <ToolOutlined />
                    <span>{line.name} - {line.alias}</span>
                    <Tag color={statusInfo.color} icon={statusInfo.icon}>{statusInfo.text}</Tag>
                  </Space>
                }
                extra={<Text type="secondary">{line.location}</Text>}
                size="small"
                hoverable
              >
                {line.currentWorkOrder && (
                  <div style={{ marginBottom: 12 }}>
                    <Text type="secondary">当前工单：</Text>
                    <Text strong>{line.currentWorkOrder}</Text>
                    <Divider type="vertical" />
                    <Text type="secondary">产品：</Text>
                    <Text strong>{line.product}</Text>
                  </div>
                )}

                {/* 生产进度 */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text type="secondary">生产进度</Text>
                    <Text>{line.completedQty} / {line.plannedQty}</Text>
                  </div>
                  <Progress
                    percent={progressPercent}
                    status={line.status === 'maintenance' ? 'exception' : 'active'}
                    strokeColor={statusInfo.color}
                  />
                </div>

                {/* 设备状态 */}
                <div style={{ marginBottom: 12 }}>
                  <Text type="secondary" style={{ display: 'block', marginBottom: 6 }}>设备状态</Text>
                  <Space wrap>
                    {line.equipment.map(eq => (
                      <Tooltip key={eq.id} title={`负载: ${eq.load}%`}>
                        <Badge
                          status={eq.status === 'running' ? 'success' : eq.status === 'maintenance' ? 'error' : 'default'}
                          text={<Text style={{ fontSize: 12 }}>{eq.name}</Text>}
                        />
                      </Tooltip>
                    ))}
                  </Space>
                </div>

                {/* 物料消耗 */}
                {line.materials.length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <Text type="secondary" style={{ display: 'block', marginBottom: 6 }}>物料消耗</Text>
                    <Space direction="vertical" size={2} style={{ width: '100%' }}>
                      {line.materials.map((m, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Text style={{ fontSize: 12 }}>
                            {m.type} ({m.batch})
                            {m.source === 'MES人工记录' && <Tag color="blue" style={{ marginLeft: 4, fontSize: 10 }}>MES介入</Tag>}
                          </Text>
                          <Text style={{ fontSize: 12 }}>{m.qty}{m.unit}</Text>
                        </div>
                      ))}
                    </Space>
                  </div>
                )}

                {/* 告警 */}
                {line.alerts.length > 0 && (
                  <div>
                    {line.alerts.map((alert, i) => (
                      <Alert
                        key={i}
                        message={alert}
                        type="warning"
                        showIcon
                        icon={<ExclamationCircleOutlined />}
                        style={{ marginBottom: 8, padding: '4px 8px' }}
                      />
                    ))}
                  </div>
                )}
              </Card>
            </Col>
          );
        })}
      </Row>
    </div>
  );
};

export default Dashboard;