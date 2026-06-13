import _createImageButton from '../../ui_core/_createImageButton';
import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import EmoticonsMenuShowing from '../../emoticons/EmoticonsMenuShowing';
import GenericPopupMenu from '../../components/GenericPopupMenu';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import i from '../../ui_core/i';
import Emoticons from './Emoticons';
import Gifs from './Gifs';
import './EmoticonsMenu.css';
export default class EmoticonsMenu extends GenericPopupMenu{
	constructor({model}){
		console.log('emoticons menu model was');
		console.log(model);
		
		super({
			model, 
			className:'emoticons-menu', 
			title:'', 
			hideOnClickedOff:true, 
			propertyNameVisible:'visible',
			hasBlocker:true
		});
		this._showingChanged = this._showingChanged.bind(this);
		this.dispose = this.dispose.bind(this);
		const innerElement = this._innerElement;
		const disposes = [];
		this._disposes = disposes;
		this._emoticons = new Emoticons({model});
		this._gifs = new Gifs({model});
		this._topBar = E.div('top-bar');
		const buttonEmoticons = _createImageHoverTextButton(i('Emoticon'), i('EmoticonHover'), 
			'button-emoticons', model.showEmoticons, disposes, 'Emoticons');
		const buttonGifs = _createImageHoverTextButton(i('Gif'), i('GifHover'), 
			'button-gifs', model.showGifs, disposes, 'Gifs');
		[buttonEmoticons, buttonGifs].forEach(e=>
			this._headingElement.insertBefore(e, this._headingElement.childNodes[0]));
		this._element.appendChild(this._topBar);
		innerElement.appendChild(this._emoticons.element);
		innerElement.appendChild(this._gifs.element);
		PropertyBindingFactory.standard(this, model, 'showing', this._showingChanged);
	}
	get element(){
		return this._element;
	}
	_showingChanged(value){
		if(value===this._currentShowingClassName)return;
		if(this._currentShowingClassName){
			this._element.classList.remove(this._currentShowingClassName);
		}
		if(isNullOrUndefined(value)){
			this._currentShowingClassName = null;
			return;
		}
		this._currentShowingClassName = EmoticonsMenuShowing.getClassName(value);
		this._element.classList.add(this._currentShowingClassName);
	}
	dispose(){
		this._disposes?.forEach(d=>d());
		this.myBindings?.dispose();
	}
}