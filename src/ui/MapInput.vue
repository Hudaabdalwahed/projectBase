<script setup lang="ts">
  import 'ol/ol.css'
  import { Map, View } from 'ol'
  import { Tile as TileLayer, Vector as VectorLayer } from 'ol/layer'
  import { Vector as VectorSource, XYZ } from 'ol/source'
  import { Draw } from 'ol/interaction'
  import GeoJSON from 'ol/format/GeoJSON'
  import type { GeoJSONGeometry } from 'ol/format/GeoJSON'
  import type { Type } from 'ol/geom/Geometry'
  import { fromLonLat } from 'ol/proj'
  import { ref, shallowRef, watch, onMounted, onUnmounted, type PropType } from 'vue'
  import { useToastStore } from '@/composables/use-toast'
  const toast = useToastStore()
  const props = defineProps({
    geometryType: {
      type: String as PropType<Type>,
      default: 'Point',
    },
    projection: {
      type: String,
      default: 'EPSG:4326',
    },
    placeholder: {
      type: String,
      default: 'رسم على الخريطة',
    },
    width: {
      type: String,
      default: '100%',
    },
    Url: {
      type: String,
      default: null,
    },
  })

  const geoJsonValue = ref<GeoJSONGeometry | ''>('')
  const showMap = ref(false)
  const map = ref<Map | null>(null)
  const vectorLayer: VectorLayer = new VectorLayer({
    source: new VectorSource(),
  })
  const drawInteraction = shallowRef<Draw | null>(null)

  const initializeMap = () => {
    map.value = new Map({
      target: 'mapinput',
      layers: [
        new TileLayer({
          source: new XYZ({
            url: props.Url,
          }),
        }),
        vectorLayer,
      ],
      view: new View({
        center: fromLonLat([44.0, 33.0]),
        zoom: 6,
      }),
    })

    addDrawInteraction()
  }

  const addDrawInteraction = () => {
    if (drawInteraction.value) {
      map.value?.removeInteraction(drawInteraction.value)
    }

    drawInteraction.value = new Draw({
      source: vectorLayer.getSource()!,
      type: props.geometryType,
    })

    drawInteraction.value.on('drawstart', () => {
      vectorLayer.getSource()?.clear()
    })

    map.value?.addInteraction(drawInteraction.value)
  }
  const saveGeoJson = () => {
    const features = vectorLayer.getSource()?.getFeatures()
    if (!features || features.length === 0) {
      toast.error('يرجى رسم شكل على الخريطة أولاً')
      return
    }

    const geoJsonFormat = new GeoJSON()
    const geoJsonData = geoJsonFormat.writeGeometryObject(features[0].getGeometry()!, {
      dataProjection: props.projection,
      featureProjection: props.projection,
    })

    geoJsonValue.value = geoJsonData
    showMap.value = false
  }

  const cancel = () => {
    vectorLayer.getSource()?.clear()
    showMap.value = false
  }

  const clearDrawing = () => {
    vectorLayer.getSource()?.clear()
  }

  watch(
    () => props.geometryType,
    () => {
      addDrawInteraction()
    }
  )

  onMounted(() => {
    initializeMap()
  })

  onUnmounted(() => {
    if (map.value) {
      map.value.setTarget(null)
    }
  })
</script>

<template>
  <div class="input-map-container" :style="{ width: props.width }">
    <div class="input-wrapper" @click="showMap = true">
      <input
        type="text"
        readonly
        :placeholder="placeholder"
        :value="geoJsonValue ? 'تم حفظ الإحداثيات' : 'انقر لرسم على الخريطة'"
        class="map-input"
        :class="{ 'has-value': geoJsonValue }"
      />
      <span class="input-icon material-icons-round">map</span>
    </div>

    <Teleport to="body">
      <div v-if="showMap" class="map-modal-overlay">
        <div class="map-modal-backdrop" @click="showMap = false"></div>

        <div class="map-modal">
          <div class="modal-header">
            <h3>رسم على الخريطة</h3>
            <button class="close-btn" @click="showMap = false" aria-label="إغلاق">
              <span class="material-icons-round">close</span>
            </button>
          </div>

          <div class="modal-body">
            <div class="map-info">
              <span class="geometry-type"
                >نوع الرسم:
                {{
                  props.geometryType === 'Point'
                    ? 'نقطة'
                    : props.geometryType === 'LineString'
                      ? 'خط'
                      : props.geometryType === 'Polygon'
                        ? 'مضلع'
                        : 'شكل'
                }}</span
              >
              <button
                class="clear-btn"
                @click="clearDrawing"
                v-if="vectorLayer.getSource()?.getFeatures().length"
              >
                <span class="material-icons-round">clear</span>
                مسح الرسم
              </button>
            </div>

            <div id="mapinput" class="map-view"></div>
          </div>

          <div class="modal-actions">
            <button class="btn btn-secondary" @click="cancel">
              <span class="material-icons-round">cancel</span>
              إلغاء
            </button>
            <button class="btn btn-primary" @click="saveGeoJson">
              <span class="material-icons-round">save</span>
              حفظ الإحداثيات
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
  .input-map-container {
    position: relative;
    width: 100%;
  }

  .input-wrapper {
    position: relative;
    cursor: pointer;
    width: 100%;
  }

  .map-input {
    width: 100%;
    height: 48px;
    padding: 0.75rem 3rem 0.75rem 1rem;
    border: 2px solid var(--border-color, #e5e7eb);
    border-radius: var(--br1);
    background: var(--scColor, #ffffff);
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: right;
    direction: rtl;
  }

  .map-input:hover {
    border-color: var(--mainColor, #3b82f6);
  }

  .map-input:focus {
    outline: none;
    border-color: var(--mainColor, #3b82f6);
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  .map-input.has-value {
    border-color: var(--success-color, #10b981);
    background: var(--success-light, #ecfdf5);
  }

  .input-icon {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-secondary, #6b7280);
    pointer-events: none;
  }

  /* Modal Styles */
  .map-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: var(--l3, 1000);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
  }

  .map-modal-backdrop {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
  }

  .map-modal {
    position: relative;
    background: var(--scColor, #ffffff);
    border-radius: var(--br1);
    box-shadow: var(--shadow-xl, 0 20px 25px -5px rgba(0, 0, 0, 0.1));
    width: 100%;
    max-width: 900px;
    max-height: 90vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    animation: modalSlideIn 0.3s ease-out;
  }

  @keyframes modalSlideIn {
    from {
      opacity: 0;
      transform: scale(0.95) translateY(-10px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.25rem 1.5rem;
    border-bottom: 1px solid var(--border-color, #e5e7eb);
    background: var(--bg-secondary, #f8fafc);
  }

  .modal-header h3 {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--text-primary, #1f2937);
  }

  .close-btn {
    background: none;
    border: none;
    padding: 0.5rem;
    border-radius: var(--br1);
    cursor: pointer;
    color: var(--text-secondary, #6b7280);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .close-btn:hover {
    background: var(--hover-color, #f3f4f6);
    color: var(--text-primary, #374151);
  }

  .modal-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 1.5rem;
    gap: 1rem;
    min-height: 0;
  }

  .map-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 1rem;
    background: var(--bg-secondary, #f8fafc);
    border-radius: var(--br1);
    border: 1px solid var(--border-color, #e5e7eb);
  }

  .geometry-type {
    font-weight: 500;
    color: var(--text-primary, #374151);
  }

  .clear-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--error-light, #fef2f2);
    color: var(--error-color, #ef4444);
    border: 1px solid var(--error-border, #fecaca);
    padding: 0.5rem 0.75rem;
    border-radius: var(--br1);
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .clear-btn:hover {
    background: var(--error-color, #ef4444);
    color: white;
  }

  .map-view {
    width: 100%;
    flex: 1;
    min-height: 400px;
    border-radius: var(--br1);
    border: 1px solid var(--border-color, #e5e7eb);
    overflow: hidden;
  }

  .modal-actions {
    display: flex;
    gap: 0.75rem;
    justify-content: flex-end;
    padding: 1.25rem 1.5rem;
    border-top: 1px solid var(--border-color, #e5e7eb);
    background: var(--bg-secondary, #f8fafc);
  }

  .btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: var(--br1);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    font-size: 0.875rem;
  }

  .btn-secondary {
    background: var(--bg-secondary, #f8fafc);
    color: var(--text-secondary, #6b7280);
    border: 1px solid var(--border-color, #e5e7eb);
  }

  .btn-secondary:hover {
    background: var(--hover-color, #f3f4f6);
    color: var(--text-primary, #374151);
  }

  .btn-primary {
    background: var(--mainColor, #3b82f6);
    color: white;
    border: 1px solid var(--mainColor, #3b82f6);
  }

  .btn-primary:hover {
    background: var(--mainColor-dark, #1e40af);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  }

  /* Responsive Design */
  @media (max-width: 768px) {
    .map-modal {
      max-height: 95vh;
      margin: 0.5rem;
    }

    .modal-body {
      padding: 1rem;
    }

    .map-view {
      min-height: 300px;
    }

    .map-info {
      flex-direction: column;
      gap: 0.75rem;
      align-items: stretch;
    }

    .modal-actions {
      flex-direction: column-reverse;
    }

    .btn {
      width: 100%;
      justify-content: center;
    }
  }

  @media (max-width: 480px) {
    .modal-header {
      padding: 1rem 1.25rem;
    }

    .modal-body {
      padding: 0.875rem;
    }

    .modal-actions {
      padding: 1rem 1.25rem;
    }

    .map-view {
      min-height: 250px;
    }
  }

  /* Dark Mode Support */
  @media (prefers-color-scheme: dark) {
    .input-map-container {
      --scColor: #1f2937;
      --bg-secondary: #374151;
      --border-color: #4b5563;
      --text-primary: #f9fafb;
      --text-secondary: #d1d5db;
      --hover-color: #374151;
      --success-color: #34d399;
      --success-light: #065f46;
      --error-color: #f87171;
      --error-light: #7f1d1d;
      --error-border: #991b1b;
    }
  }

  /* Reduced Motion Support */
  @media (prefers-reduced-motion: reduce) {
    .map-modal,
    .map-input,
    .btn,
    .close-btn,
    .clear-btn {
      animation: none;
      transition: none;
    }
  }
</style>
