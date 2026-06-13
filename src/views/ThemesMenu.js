import E from '../ui_core/E';
import i from '../ui_core/i';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../ui_core/_addElseRemoveClass';
import ClickedOffManager from '../ui_core/ClickedOffManager';
import _createImageHoverButton from '../ui_core/_createImageHoverButton';
import OrderedItems from '../tippler_ui/OrderedItems';
import GenericPopupMenu from '../components/GenericPopupMenu';
import ThemesMenuEntry from './ThemesMenuEntry';
import './ThemesMenu.css';
export default class ThemesMenu extends GenericPopupMenu{
	constructor({model}){
		super({
			model,
			className: 'themes-menu',
			title: 'Themes',
			hideOnClickedOff:true,
			propertyNameVisible:'menuVisible',
			hasBlocker:true
		});
		this._model = model;
		const disposes = this._disposes;
		this._visibleChanged = this._visibleChanged.bind(this);
		this._createEntryView = this._createEntryView.bind(this);
		this._hide = this._hide.bind(this);
		this.dispose = this.dispose.bind(this);
		this._entriesElement = E.div('entries');
		this._element.appendChild(this._entriesElement);
		this._orderedItems = new OrderedItems({element:this._entriesElement,
			model, propertyNameItems:'entries', 
			createView:this._createEntryView});
		this._innerElement.appendChild(this._entriesElement);
		this._clickedOffManager = new ClickedOffManager({element:this._element
			, hide:this._hide});
	}
	get element(){
		return this._element;
	}
	_createEntryView(model){
		return new ThemesMenuEntry({model});
	}
	dispose(){
		this._orderedItems.dispose();
		super.dispose();
	}
}