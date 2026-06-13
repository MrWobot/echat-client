import E from '../../ui_core/E';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import GenericPopupMenu from '../../components/GenericPopupMenu';
import i from '../../ui_core/i';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import TextBox from '../../tippler_ui/TextBox';
import Scroller from '../../components/Scroller';
import './ReportMenu.scss';
export default class ReportMenuCategory{
	constructor({model}){
		this.dispose= this.dispose.bind(this);
		this._disposes = [];
		this._element = _createImageHoverTextButton(i('RightArrow'), i('RightArrowHover'), 'category', model.clicked, this._disposes, model.text, false);
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
	}
}