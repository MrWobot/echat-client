import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import SnippetsConnectionsViewModel from '../view_models/SnippetsConnectionsViewModel';
import CompactSnippetInfo from './CompactSnippetInfo';
import OrderedItems from '../tippler_ui/OrderedItems';
import ScrollBar from '../components/ScrollBar';
import E from '../ui_core/E';
export default class SearchResults{
	constructor({model}){
		this._element = E.div('search-results');
		this._innerElement = E.div('inner');
		this._activeInUIChanged= this._activeInUIChanged.bind(this);
		this._orderedItemsChanged= this._orderedItemsChanged.bind(this);
		this.dispose= this.dispose.bind(this);
		this.resize= this.resize.bind(this);
		this._element.appendChild(this._innerElement);
		this._orderedItems = new OrderedItems({
			element:this._innerElement, 
			model, 
			propertyNameItems:'snippets', 
			createView:this._createEntry
		});
		this._scrollBar = new ScrollBar({horizontalElseVertical:false, elementBeingScrolled:this._innerElement, positionedRelative:true});
		this._element.appendChild(this._scrollBar.element);
		this._orderedItems.addEventListener('changed', this._orderedItemsChanged);
		PropertyBindingFactory.standard(this, model, 'activeInUI', this._activeInUIChanged);
	}
	resize(){
		this._scrollBar.resize();
	}
	_activeInUIChanged(value){
		if(value)setTimeout(this.resize, 0);
	}
	_orderedItemsChanged(){
		this.resize();
	}
	get element(){
		return this._element;
	}
	_createEntry(model){
		return new CompactSnippetInfo({model});
	}
	dispose(){
		this.myBindings.dispose();
		this._orderedItems.removeEventListener('changed', this._orderedItemsChanged);
		this._orderedItems.dispose();
	}
}