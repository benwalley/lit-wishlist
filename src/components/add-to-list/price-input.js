import {LitElement, html, css} from 'lit';
import buttonStyles from '../../css/buttons.js'

class PriceInput extends LitElement {
    static properties = {
        isRange: {type: Boolean, reflect: true},
        singlePrice: {type: Number, reflect: true},
        minPrice: {type: Number, reflect: true},
        maxPrice: {type: Number, reflect: true},
    };

    constructor() {
        super();
        this.isRange = false; // Default to single price mode
        this.singlePrice = null;
        this.minPrice = null;
        this.maxPrice = null;
        // Raw text the user typed, so partial values like "12." aren't overwritten on re-render
        this._rawText = {};
    }

    static get styles() {
        return [
            buttonStyles,
            css`
                .header {
                    display: flex;
                    justify-content: space-between;
                }
                
                .price-input-container {
                    display: flex;
                    flex-direction: column;
                    
                    .button {
                        margin-left: auto;
                    }
                }
                
                .two-input-container {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: var(--spacing-small);
                }
                
                input {
                    padding: 5px;
                    font-size: 1rem;
                    width: 100px;
                }

                double-round-arrows-icon {
                    font-size: 1.2em;
                }
            `
        ]
    }
    ;

    _toggleMode() {
        this.isRange = !this.isRange;
        this._emitChange();
    }

    _parsePrice(raw) {
        const num = parseFloat(raw);
        return isNaN(num) ? null : num;
    }

    _onPriceInput(field, e) {
        const raw = e.target.value;
        this._rawText[field] = raw;
        this[field] = this._parsePrice(raw);
        this._emitChange();
    }

    // Show what the user typed as long as it still matches the numeric value,
    // otherwise (e.g. value set from outside) show the numeric value.
    _displayValue(field) {
        const raw = this._rawText[field];
        if (raw !== undefined && this._parsePrice(raw) === this[field]) {
            return raw;
        }
        return this[field] ?? '';
    }

    _emitChange() {
        this.dispatchEvent(
            new CustomEvent('price-change', {
                detail: {
                    isRange: this.isRange,
                    singlePrice: this.singlePrice,
                    minPrice: this.minPrice,
                    maxPrice: this.maxPrice,
                },
                bubbles: true,
                composed: true,
            })
        );
    }

    render() {
        return html`
            <div class="price-input-container">
                <div class="header">
                    <strong>Price</strong>
                    <button type="button" @click=${this._toggleMode} class="button small-link-button">
                        ${this.isRange ? 'Switch to Single Price' : 'Switch to Range'}
                    </button>
                </div>
                
                ${this.isRange
                        ? html`
                            <div class="two-input-container">
                                <custom-input
                                        class="small-input"
                                        type="number"
                                        placeholder="Min Price"
                                        .value=${this._displayValue('minPrice')}
                                        @input=${(e) => this._onPriceInput('minPrice', e)}
                                ></custom-input>
                                <custom-input
                                        class="small-input"
                                        type="number"
                                        placeholder="Max Price"
                                        .value=${this._displayValue('maxPrice')}
                                        @input=${(e) => this._onPriceInput('maxPrice', e)}
                                ></custom-input>
                            </div>
                            
                        `
                        : html`
                            <custom-input
                                    class="single-input"
                                    type="number"
                                    placeholder="Price"
                                    .value=${this._displayValue('singlePrice')}
                                    @input=${(e) => this._onPriceInput('singlePrice', e)}
                            ></custom-input>
                        `}
            </div>
        `;
    }
}

customElements.define('price-input', PriceInput);
