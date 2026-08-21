<script setup lang="ts">
import { computed } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import type {
  ColDef,
  GetRowIdParams,
  ValueGetterParams,
  CellClassParams,
} from 'ag-grid-community'
import { useItemsStore } from '@/stores/items'
import type { Item } from '@/types'

type GridItem = Item & { parent: string | null }

const store = useItemsStore()

const rowData = computed<GridItem[]>(() =>
  store.items.items.map((item) => ({
    ...item,
    parent: item.parent === null || item.parent === undefined ? null : String(item.parent),
  })),
)

function getCategory(id: number | string): 'Группа' | 'Элемент' {
  return store.getChildren(id).length > 0 ? 'Группа' : 'Элемент'
}

const columnDefs: ColDef<GridItem>[] = [
  {
    headerName: '№ п\\п',
    valueGetter: (params) => (params.node?.rowIndex ?? 0) + 1,
    width: 90,
    maxWidth: 110,
    suppressMovable: true,
  },
  {
    headerName: 'Категория',
    minWidth: 220,
    flex: 1,
    showRowGroup: true,
    cellRenderer: 'agGroupCellRenderer',
    cellRendererParams: {
      suppressCount: true,
    },
    valueGetter: (params: ValueGetterParams<GridItem>) => {
      if (!params.data) return ''
      return getCategory(params.data.id)
    },
    cellClass: (params: CellClassParams<GridItem>) => {
      if (!params.data) return ''
      return getCategory(params.data.id) === 'Группа' ? 'category-group' : 'category-element'
    },
  },
  {
    headerName: 'Наименование',
    field: 'label',
    flex: 1,
    cellStyle: { fontWeight: 'bold' },
  },
]

const defaultColDef: ColDef = {
  sortable: false,
  filter: false,
  resizable: true,
}

const getRowId = (params: GetRowIdParams<GridItem>) => String(params.data.id)
</script>

<template>
  <div class="items-tree-grid ag-theme-quartz">
    <AgGridVue
      style="width: 100%; height: 100%"
      :rowData="rowData"
      :columnDefs="columnDefs"
      :defaultColDef="defaultColDef"
      :treeData="true"
      treeDataDisplayType="custom"
      treeDataParentIdField="parent"
      :groupDefaultExpanded="-1"
      :animateRows="true"
      :getRowId="getRowId"
    />
  </div>
</template>

<style scoped>
.items-tree-grid {
  width: 100%;
  height: 480px;
}

.items-tree-grid :deep(.category-group) {
  font-weight: 700;
}

.items-tree-grid :deep(.category-element) {
  font-weight: 400;
}
</style>
