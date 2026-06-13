import E from '../../ui_core/E';
import DateTimeHelper from '../../core/DateTimeHelper';
import i from '../../ui_core/i';
import getAbsoluteRectangle from '../../ui_core/getAbsoluteRectangle';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _createAvatar from '../../components/_createAvatar';
import MessageGroup from './MessageGroup';
import './MessageGroup.scss';
export default class MessageGroupWithIgnore extends MessageGroup{
	constructor({model, callbackChanged, createMessage}){
		super({model, callbackChanged, createMessage});
		this._generateIgnoredContent = this._generateIgnoredContent.bind(this);
		this._update= this._update.bind(this);
		this._propertyBindingIsIgnored = PropertyBindingFactory.standard(
			this, model, 'isIgnored', (value)=>{
			this._isIgnored = value;
			this._update();
		}, true);
		this._isIgnored = this._propertyBindingIsIgnored.get();
		this._update();
	}
	_update(){
		if(this._currentInnerElements){
			this._currentInnerElements.forEach(e=>this._element.removeChild(e));
			this._currentInnerElements = [];
		}
		_addElseRemoveClass(this._showIgnored, 'show-ignored', this._element);
		if(this._isIgnored){
			if(!this._ignoredInnerElement){
				this._generateIgnoredContent.bind(this)();
			}
			this._currentInnerElements.push(this._ignoredInnerElement);
		}
		if(!this._isIgnored||this._showIgnored){
			if(!this._innerElement){
				this._generateNormalContent.bind(this)();
			}
			this._currentInnerElements.push(this._innerElement);
		}
		this._currentInnerElements.forEach(e=>this._element.appendChild(e));
	}
	_generateIgnoredContent(){
		const disposes = this._disposes;
		const showIgnored =()=>{
			this._showIgnored = true;
			this._element.scrollIntoView();
			this._update();
		};
		const hideIgnored =()=>{
			this._showIgnored = false;
			this._update();
		};
		this._ignoredInnerElement = E.div('ignored-inner');
		const ignoredDescriptionElement = E.div('ignored-description');
		ignoredDescriptionElement.textContent='blocked message';
		const buttonShow = _createImageHoverTextButton(i('EyeDim'), i('EyeDimHover'), 'button-show', showIgnored, disposes, 'show');
		const buttonHide = _createImageHoverTextButton(i('EyeCrossedOutDim'), i('EyeCrossedOutDimHover'), 'button-hide', hideIgnored, disposes, 'hide');
		[ignoredDescriptionElement, buttonShow, buttonHide].forEach(e=>this._ignoredInnerElement.appendChild(e));
	}
}