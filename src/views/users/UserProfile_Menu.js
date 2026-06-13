import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import _createImageHoverTextButton  from '../../ui_core/_createImageHoverTextButton';
import _addElseRemoveClass  from '../../ui_core/_addElseRemoveClass';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import UserProfileShowing from '../../enums/UserProfileShowing';
import LayoutOptions from '../../enums/LayoutOptions';
import _layoutOptionButtons from '../../tippler_ui/_layoutOptionButtons';
export default class UserProfile_Menu{
	constructor({model}){
		const disposes = [];
		this._disposes =  disposes;
		this._model = model;
		this.dispose= this.dispose.bind(this);
		this._setShowing = this._setShowing.bind(this);
		this._showingChanged = this._showingChanged.bind(this);
		this._element = E.div('menu');
		const isMine = model.isMine;
		this._mapShowingToSetActive = new Map();
		
		const createOption = (imgSrc, imgHoverSrc, className, text, showing)=>{
			const element = _createImageHoverTextButton(imgSrc, imgHoverSrc, className, ()=>this._setShowing(showing), disposes, text, true);
			this._element.appendChild(element);
			this._mapShowingToSetActive.set(showing, (value)=>{
				_addElseRemoveClass(value, 'active', element);
			});
		};
		createOption(i('Info'), i('InfoHover'), 'info-button', 'Info', UserProfileShowing.Info);
		createOption(i('Images'), i('ImagesHover'), 'pictures-button', 'Pictures', UserProfileShowing.Pictures);
		this._propertyBindingShowing = PropertyBindingFactory.standard(this, model, 'showing', this._showingChanged);
		this._element.appendChild(_layoutOptionButtons(this, model, LayoutOptions.Grid|LayoutOptions.SingleItemPerRow, 'layout', disposes));
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
	}
	_setShowing(value){
		this._propertyBindingShowing.set(value);
	}
	_showingChanged(value){
		if(this._currentShowing===value)return;
		if(this._currentShowing){
			this._mapShowingToSetActive.get(this._currentShowing)(false);
		}
		this._currentShowing = value;
		this._mapShowingToSetActive.get(value)(true);
	}
}