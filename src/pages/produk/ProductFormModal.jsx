import { useState } from 'react'
import { Check, ImagePlus, Plus, UploadCloud, X } from 'lucide-react'
import './ProductFormModal.css'

const units = ['kg', 'gram', 'liter', 'ml', 'pcs', 'pack', 'ikat', 'pouch', 'sak', 'botol']

function formatPrice(value) {
  if (value === '' || value === null || value === undefined) return 'Isi harga'
  return `Rp ${new Intl.NumberFormat('id-ID').format(Number(value))}`
}

function variantLabel(variant) {
  if (!variant) return 'Varian'
  if (variant.name?.trim()) return variant.name
  if (!variant.quantityValue) return 'Varian baru — atur ukuran'
  const unit = variant.unit || 'kg'
  return `${variant.quantityValue} ${unit}`
}

function ProductFormModal({
  product,
  isEditing,
  onChange,
  onClose,
  onSave,
  onUpload,
  categories = [],
  saving = false,
}) {
  const variants = product.variants ?? []
  const selectedIndex = Math.min(product.selectedVariantIndex ?? 0, variants.length - 1)
  const selectedVariant = variants[selectedIndex]
  const isExistingVariant = isEditing && Boolean(selectedVariant?.id)
  const [imageLoadError, setImageLoadError] = useState(false)

  function handleChange(event) {
    const { checked, name, type, value } = event.target
    onChange({
      ...product,
      [name]:
        type === 'checkbox'
          ? checked
          : type === 'number' && value !== ''
            ? Number(value)
            : value,
    })
  }

  function updateVariant(index, changes) {
    onChange({
      ...product,
      variants: variants.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, ...changes } : variant,
      ),
    })
  }

  function updateSelectedVariant(changes) {
    const updatedVariant = { ...selectedVariant, ...changes }
    if ('quantityValue' in changes || 'unit' in changes) {
      updatedVariant.name = updatedVariant.quantityValue
        ? `${updatedVariant.quantityValue} ${updatedVariant.unit || 'kg'}`
        : ''
    }
    updateVariant(selectedIndex, updatedVariant)
  }

  function selectVariant(index) {
    onChange({ ...product, selectedVariantIndex: index })
  }

  function addVariant() {
    const nextVariants = [
      ...variants,
      {
        id: null,
        name: '',
        sku: '',
        quantityValue: '',
        unit: selectedVariant?.unit || 'kg',
        price: '',
        discountPrice: '',
        stock: 0,
        isDefault: variants.length === 0,
        isActive: true,
      },
    ]
    onChange({
      ...product,
      variants: nextVariants,
      selectedVariantIndex: nextVariants.length - 1,
    })
  }

  function removeVariant(index) {
    if (variants.length <= 1) return
    const nextVariants = variants.filter((_, variantIndex) => variantIndex !== index)
    if (variants[index]?.isDefault) {
      nextVariants[0] = { ...nextVariants[0], isDefault: true }
    }
    const nextIndex =
      index < selectedIndex ? selectedIndex - 1 : Math.min(selectedIndex, nextVariants.length - 1)
    onChange({
      ...product,
      variants: nextVariants,
      selectedVariantIndex: nextIndex,
    })
  }

  function setDefaultVariant(index) {
    onChange({
      ...product,
      variants: variants.map((variant, variantIndex) => ({
        ...variant,
        isDefault: variantIndex === index,
      })),
      selectedVariantIndex: index,
    })
  }

  function handleImageChange(event) {
    setImageLoadError(false)
    onUpload(event)
  }

  const displayName = selectedVariant
    ? `${product.name} ${variantLabel(selectedVariant)}`.trim()
    : product.name
  const createdDate = product.createdAt
    ? new Date(product.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : ''

  return (
    <div
      className="product-modal__backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        aria-labelledby="product-modal-title"
        aria-modal="true"
        className="product-modal"
        role="dialog"
      >
        <header className="product-modal__header">
          <div>
            <h2 id="product-modal-title">
              {isEditing ? `Edit Produk: ${displayName}` : 'Tambah Produk Baru ke Katalog'}
            </h2>
            <p>
              {isEditing
                ? `${selectedVariant?.sku || 'SKU belum diatur'}${createdDate ? ` · Terdaftar ${createdDate}` : ''}`
                : 'Lengkapi detail informasi produk sembako agar tampil di aplikasi pelanggan.'}
            </p>
          </div>
          <button
            aria-label="Tutup form produk"
            className="product-modal__close"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={16} />
          </button>
        </header>

        <form className="product-modal__form" onSubmit={onSave}>
          <div className="product-modal__upload-row">
            <span className="product-modal__image">
              {product.imageUrl && !imageLoadError ? (
                <img
                  src={product.imageUrl}
                  alt=""
                  onError={() => setImageLoadError(true)}
                />
              ) : (
                <ImagePlus aria-hidden="true" size={22} />
              )}
            </span>
            <label className="product-modal__upload-copy" htmlFor="product-image">
              <strong>
                <UploadCloud aria-hidden="true" size={15} />
                {isEditing ? 'Foto produk saat ini' : 'Upload foto produk berkualitas'}
              </strong>
              <small>PNG, JPG, atau WEBP · Maksimal 5 MB</small>
              {isEditing && (
                <span className="product-modal__change-photo">Ganti foto produk</span>
              )}
            </label>
            <input
              accept="image/png,image/jpeg,image/webp"
              className="product-modal__file-input"
              id="product-image"
              onChange={handleImageChange}
              type="file"
            />
          </div>

          <div className="product-modal__fields">
            <label className="product-modal__field">
              <span>Nama produk *</span>
              <input
                autoFocus
                name="name"
                onChange={handleChange}
                placeholder="Contoh: Minyak Goreng"
                required
                value={product.name}
              />
            </label>
            <label className="product-modal__field">
              <span>SKU / barcode *</span>
              <input
                name="sku"
                onChange={(event) => updateVariant(selectedIndex, { sku: event.target.value })}
                placeholder="SKU produk"
                value={selectedVariant?.sku ?? ''}
              />
            </label>
            <label className="product-modal__field">
              <span>Kategori produk *</span>
              <select
                name="categoryId"
                onChange={handleChange}
                required
                value={String(product.categoryId || '')}
              >
                <option disabled value="">
                  {categories.length ? 'Pilih kategori' : 'Kategori belum tersedia'}
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={String(category.id)}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="product-modal__field">
              <span>Satuan barang *</span>
              <span className="product-modal__input-combo">
                <input
                  aria-label="Jumlah isi atau berat"
                  min="0.01"
                  onChange={(event) =>
                      updateSelectedVariant({
                      quantityValue:
                        event.target.value === '' ? '' : Number(event.target.value),
                    })
                  }
                  required
                  step="0.01"
                  type="number"
                  value={selectedVariant?.quantityValue ?? ''}
                />
                <select
                  aria-label="Satuan"
                  onChange={(event) =>
                    updateSelectedVariant({ unit: event.target.value })
                  }
                  required
                  value={selectedVariant?.unit ?? 'kg'}
                >
                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </span>
            </label>
            <label className="product-modal__field">
              <span>Harga normal (Rp) *</span>
              <input
                min="0"
                onChange={(event) =>
                  updateVariant(selectedIndex, {
                    price: event.target.value === '' ? '' : Number(event.target.value),
                  })
                }
                required
                type="number"
                value={selectedVariant?.price ?? ''}
              />
            </label>
            <label className="product-modal__field">
              <span>Harga diskon / promo</span>
              <input
                max={selectedVariant?.price === '' ? undefined : selectedVariant?.price}
                min="0"
                onChange={(event) =>
                  updateVariant(selectedIndex, {
                    discountPrice:
                      event.target.value === '' ? '' : Number(event.target.value),
                  })
                }
                placeholder="Opsional"
                type="number"
                value={selectedVariant?.discountPrice ?? ''}
              />
            </label>
            <label className="product-modal__field">
              <span>
                {isExistingVariant
                  ? 'Update stok gudang'
                  : 'Stok gudang awal *'}
              </span>
              <input
                min={isExistingVariant ? undefined : 0}
                placeholder={isExistingVariant ? 'Contoh: 50 atau -5' : 'Jumlah stok awal'}
                onChange={(event) =>
                  isExistingVariant
                    ? updateVariant(selectedIndex, {
                        stockAdjustment:
                          event.target.value === '' ? '' : Number(event.target.value),
                      })
                    : updateVariant(selectedIndex, {
                        stock: event.target.value === '' ? '' : Number(event.target.value),
                      })
                }
                required={!isExistingVariant}
                type="number"
                value={
                  isExistingVariant
                    ? selectedVariant?.stockAdjustment ?? ''
                    : selectedVariant?.stock ?? ''
                }
              />
              {isExistingVariant && (
                <small className="product-modal__field-hint">
                  Stok saat ini: {selectedVariant.stock}. Isi perubahan (+/-) agar tercatat di riwayat.
                </small>
              )}
            </label>
            <div className="product-modal__field">
              <span>Peringatan stok menipis</span>
              <div className="product-modal__stock-hint">
                Minimal 5 {selectedVariant?.unit || 'pcs'}
              </div>
            </div>
          </div>

          <section className="product-modal__variants">
            <div className="product-modal__section-heading">
              <span>Pilih ukuran / varian *</span>
              <small>Atur harga dan stok dengan memilih varian.</small>
            </div>
            <div className="product-modal__variant-options">
              {variants.map((variant, index) => (
                <div
                  className={`product-modal__variant-option${
                    index === selectedIndex ? ' is-selected' : ''
                  }`}
                  key={variant.id ?? `new-${index}`}
                >
                  <button
                    aria-pressed={index === selectedIndex}
                    className="product-modal__variant-select"
                    onClick={() => selectVariant(index)}
                    type="button"
                  >
                    <strong>{variantLabel(variant)}</strong>
                    <small>{formatPrice(variant.price)}</small>
                  </button>
                  {variants.length > 1 && (
                    <button
                      aria-label={`Hapus varian ${variantLabel(variant)}`}
                      className="product-modal__variant-remove"
                      onClick={() => removeVariant(index)}
                      title="Hapus varian"
                      type="button"
                    >
                      <X aria-hidden="true" size={12} />
                    </button>
                  )}
                  {variant.isDefault && (
                    <span className="product-modal__default-badge">Utama</span>
                  )}
                </div>
              ))}
              <button
                className="product-modal__add-variant"
                onClick={addVariant}
                type="button"
              >
                <Plus aria-hidden="true" size={15} />
                <span>Tambah varian</span>
              </button>
            </div>
            <label className="product-modal__default-variant">
              <input
                checked={Boolean(selectedVariant?.isDefault)}
                name="productDefaultVariant"
                onChange={() => setDefaultVariant(selectedIndex)}
                type="radio"
              />
              <span>Jadikan varian ini sebagai pilihan utama di katalog</span>
            </label>
          </section>

          <label className="product-modal__field product-modal__description">
            <span>Deskripsi produk</span>
            <textarea
              name="description"
              onChange={handleChange}
              placeholder="Informasi produk untuk pelanggan"
              rows={2}
              value={product.description}
            />
          </label>

          <label className="product-modal__publish">
            <span>
              <strong>Status produk</strong>
              <small>Aktif dan dapat dilihat pelanggan</small>
            </span>
            <input
              checked={product.isPublished}
              name="isPublished"
              onChange={handleChange}
              role="switch"
              type="checkbox"
            />
          </label>

          <footer className="product-modal__footer">
            <button
              className="product-modal__cancel"
              onClick={onClose}
              type="button"
            >
              Batal
            </button>
            <button className="product-modal__save" disabled={saving} type="submit">
              <Check aria-hidden="true" size={14} />
              <span>
                {saving
                  ? 'Menyimpan...'
                  : isEditing
                    ? 'Perbarui perubahan'
                    : 'Simpan & publikasikan'}
              </span>
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default ProductFormModal
