import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import eventEnable from '../../core/eventEnable';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import _createTextButton from '../../ui_core/_createTextButton';
import getAbsoluteRectangle from '../../ui_core/getAbsoluteRectangle';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import i from '../../ui_core/i';
import './ConversationInput.scss';
import TextBox from '../../tippler_ui/TextBox';
import EditableDiv from '../../components/EditableDiv';
import Emoticon from '../../views/emoticons/Emoticon';
import RichTextParser from '../../ui_core/RichTextParser';
import EmoticonsManager from '../../emoticons/EmoticonsManager';
import EmoticonView from '../../views/emoticons/Emoticon';
import MentionView from '../../views/echat/Mention';
import HashTagView from '../../views/echat/HashTag';
import UsernameSearchViewModel from '../../view_models/echat/UsernameSearchViewModel';
import HashTagSearchInlineViewModel from '../../view_models/echat/HashTagSearchInlineViewModel';
import NodeType from '../../enums/NodeType';
import buildReplyField from './buildReplyField';
import OrderedItems from '../../tippler_ui/OrderedItems';
import MessagePictureUpload from './MessagePictureUpload';
import MessageVideoUpload from './MessageVideoUpload';
import MultimediaType from '../../enums/MultimediaType';
import GeneratedConstants from '../../constants/Generated';
import DragDropZone from '../../components/DragDropZone';

const INVISIBLE_SPACE = String.fromCharCode(65279);
const TERMINATION_CHARACTERS_FOR_LHS_TEXT =['\xa0', ' ','.','\r', '\n', INVISIBLE_SPACE];
const REGEXP_VALID_HASH_TAG = new RegExp(`^#(?:[${GeneratedConstants.HashTags.ALLOWED_CHARACTERS_STRING_LITERAL}])+(?: )*\$`);
export default class ConversationInput{
	constructor({model, useButtonBar, doneCancelButtons,hasReplyField, editor, placeholder, contextElement}){
		eventEnable(this);
		if(isNullOrUndefined(hasReplyField))
			hasReplyField= true;
		this._model = model;
		this._contextElement= contextElement;
		const disposes = (this._disposes = []);
		this._disposesForEditableDivClear=[];
		this.dispose = this.dispose.bind(this);
		this._focusEnd = this._focusEnd.bind(this);
		this._pickedEmoticon = this._pickedEmoticon.bind(this);
		this._handleModifiedTextRange= this._handleModifiedTextRange.bind(this);
		this._handleEmpty= this._handleEmpty.bind(this);
		this._onEnter = this._onEnter.bind(this);
		this._getNewTextInterestedIn = this._getNewTextInterestedIn.bind(this);
		this._insertMention = this._insertMention.bind(this);
		this._insertHashTag = this._insertHashTag.bind(this);
		this._insert = this._insert.bind(this);
		this._addStartEndTextToNewNodes = this._addStartEndTextToNewNodes.bind(this);
		this._takeClientMessageAndClear= this._takeClientMessageAndClear.bind(this);
		this.setContent = this.setContent.bind(this);
		this.reset = this.reset.bind(this);
		this._refocus = this._refocus.bind(this);
		this._handleDragDrop = this._handleDragDrop.bind(this);
		this._element = E.div('conversation-input');
		const mainElement = E.div('main');
		this._inputWrapperElement = E.div('input-wrapper');
		var contentEditableSupport = "contentEditable" in document.documentElement;
		this._editableDiv = new EditableDiv({
			className:'input',
			onEnter:this._onEnter
		});
		this._editableDiv.addEventListener('modifiedTextRange', this._handleModifiedTextRange);
		this._editableDiv.addEventListener('empty', this._handleEmpty);
		this._editableDiv.contentElement.addEventListener('paste', model.handlePaste);
		const placeholderElement = E.div('placeholder');
		placeholderElement.textContent = placeholder?placeholder:'Type message..';
		this._inputWrapperElement.appendChild(placeholderElement);
		const editableDivElement = this._editableDiv.element;
		editableDivElement.addEventListener('focus', ()=>{
			this._element.classList.add('focused');
		});
		editableDivElement.addEventListener('keydown', ({keyCode})=>{			
			if(keyCode===27){
				this.dispatchEvent({type:'pressedEscape'});
			}
		});
		editableDivElement.addEventListener('blur', ()=>{
			this._element.classList.remove('focused');
			_addElseRemoveClass(this._editableDiv.hasContent, 'has-content', this._element);
		});//TODO probably dont need to clean these up cos elements will be disposed but might like to
		/*
		this._textBox = new TextBox({className:'input', propertyName:'inputText',
			model,  
			isContentEditable:true,
			methodNameOnEnter:, 
			disableOnReadonly:true, 
			singleLine:false,
			placeholder:'Type message..'});*/
			
		if(hasReplyField){
			const replyFieldElement = buildReplyField({self:this, disposes, model});
			this._element.appendChild(replyFieldElement);
		}
		if(!editor||true){
			const uploadMessageMultimediasElement = E.div('upload-message-multimedias');
			this._orderedItemsUploadMessageMultimedias = new OrderedItems({
				element:uploadMessageMultimediasElement,
				model, propertyNameItems:'uploadMessageMultimedias', 
				createView:(model)=>{
					switch(model.multimediaTokenObject.multimediaType){
						case MultimediaType.MessagePicture:
							return new MessagePictureUpload({model, editable:true, isMe:true});
						case MultimediaType.MessageVideo:
							return new MessageVideoUpload({model, editable:true, isMe:true});
					}
				}
			});
			PropertyBindingFactory.standard(this, model, 'uploadMessageMultimedias', 
				(entries)=>_addElseRemoveClass(entries&&entries.length>0, 
					'has-upload-message-multimedias', this._element));
			this._element.appendChild(uploadMessageMultimediasElement);
		}
		if(!editor){
			this.focus = ()=>this._editableDiv.element.focus();
		}
		this._handleDragDrop();
		this._element.appendChild(this._dragDropZone.element);
		this._element.appendChild(mainElement);
		this._inputWrapperElement.appendChild(this._editableDiv.element);
		let lhsElement,rhsElement;
		if(useButtonBar){
			this._element.classList.add('has-buttons-bar');
			rhsElement = (lhsElement = E.div('buttons-bar'));
			mainElement.appendChild(lhsElement);
			mainElement.appendChild(this._inputWrapperElement);
		}
		else{
			lhsElement = E.div('lhs');
			mainElement.appendChild(lhsElement);
			mainElement.appendChild(this._inputWrapperElement);
			rhsElement = E.div('rhs');
			mainElement.appendChild(rhsElement);
		}
		const resets = (this._resets = []);
		const buttonImage = _createImageHoverButton(i('Image'), i('ImageHover'), 
			'button-image', model.uploadPicture, disposes, false, resets);
		const buttonVideo= _createImageHoverButton(i('Video'), i('VideoHover'), 
			'button-video', model.uploadVideo, disposes, false, resets);
		[buttonImage, buttonVideo].forEach(e=>lhsElement.appendChild(e));
		const buttonEmoticon = _createImageHoverButton(i('Emoticon'), i('EmoticonHover'), 
			'button-emoticon', ()=>model.pickEmoticon(this._pickedEmoticon, this._refocus), disposes, false, resets);
		rhsElement.appendChild(buttonEmoticon);
		if(doneCancelButtons){
			let doneButton = _createImageHoverButton(i('Tick'), i('Tick2'), 
				'button-image', this._onEnter, disposes, false, resets);
			let cancelButton = _createImageHoverButton(i('Cross2'), i('Cross3'), 
				'button-image', model.hide, disposes, false, resets);
			lhsElement.insertBefore(cancelButton, lhsElement.childNodes[0]);
			rhsElement.appendChild(doneButton);
		}
	}
	get element(){
		return this._element;
	}
	reset(){
		this._resets.forEach(r=>r());
	}
	_focusEnd(){
		this._editableDiv.focusEnd();
	}
	setContent({content, version}, focusEnd){
		this._editableDiv.clear();
		RichTextParser.fromContentToElements({
			element:this._editableDiv.contentElement, 
			content, 
			disposes:this._disposesForEditableDivClear, 
			version,
			setUneditable:true
		});
		this._editableDiv.updateInvisibleCharacters();
		if(focusEnd){
			setTimeout(this._focusEnd, 0);
		}
	}
	_onEnter(){
		if(UsernameSearchViewModel.instance.visible)
			return;
		if(HashTagSearchInlineViewModel.instance.visible)
			return;
		this._model.send(this._takeClientMessageAndClear);
	}
	_takeClientMessageAndClear(){
		const version = 2;
		const parsed = 
			RichTextParser.fromElementsToContentString({
				element:this._editableDiv.contentElement, 
				version
			});
		const {content, mentionUserIds, tags}= parsed||{};
		this._editableDiv.clear();//make sure clean up emoticons.
		this._disposesForEditableDivClear.forEach(d=>d());
		this._disposesForEditableDivClear = [];
		return {content, version, mentionUserIds, tags};
	}
	_pickedEmoticon(model){
		const view = new Emoticon({model});
		this._disposesForEditableDivClear.push(view.dispose);
		const element = view.element;
		this._editableDiv.insertAtCaret(element);
	}
	_getNewTextInterestedIn(newText, range){
		let i = range.startOffset-1;
		if(TERMINATION_CHARACTERS_FOR_LHS_TEXT.indexOf(newText[i])>=0){
			return null;
		}
		while(i>=0){
			const c = newText[i];
			if(TERMINATION_CHARACTERS_FOR_LHS_TEXT.indexOf(c)>=0){
				break;
			}
			i--;
		}
		i++;
		let j = range.startOffset;
		const length = newText.length;
		while(j<length){
			const c = newText[j];
			if(TERMINATION_CHARACTERS_FOR_LHS_TEXT.indexOf(c)>=0){
				break;
			}
			j++;
		}
		return [newText.substring(i, j), i, j];
	}
	_handleModifiedTextRange({focusNode, range, oldText, keyCode}){
		const text = focusNode.textContent;
		const res =  this._getNewTextInterestedIn(text, range);
		if(isNullOrUndefined(res)){
			const {currentHashTag} = this._model;
			if(this._currentCallbackHashTag&&currentHashTag){
				this._currentCallbackHashTag(currentHashTag);
				this._model.hideHashTagSearch();
				return;
			}
			this._currentCallbackHashTag = null;
		}
		if(!res){
			this._model.hideMentionSearch();
			this._model.hideHashTagSearch();
			return;
		}
		const [newTextInterestedIn, indexFrom, indexTo]=res;
		if(newTextInterestedIn[0]==='@'){
			const rect = getAbsoluteRectangle(this._editableDiv.element);
			this._model.doMentionSearch({
				position:{bottom:document.body.offsetHeight+10 - (rect.t),left:rect.l, width:this._editableDiv.element.clientWidth},
				str:newTextInterestedIn, 
				keyCode,
				callbackMention:(mention)=>
					this._insertMention(mention, text, indexFrom, indexTo, focusNode)
			});
			return;
		}
		if(newTextInterestedIn[0]==='#'){
			if(REGEXP_VALID_HASH_TAG.test(newTextInterestedIn)){
				console.log('match');
				const rect = getAbsoluteRectangle(this._editableDiv.element);
				this._currentCallbackHashTag = (hashTag)=>{
					console.log(hashTag);
					this._insertHashTag(hashTag, text, indexFrom, indexTo, focusNode);
				};
				this._model.doHashTagSearch({
					position:{bottom:document.body.offsetHeight+10 - (rect.t),left:rect.l, width:this._editableDiv.element.clientWidth},
					str:newTextInterestedIn, 
					keyCode,
					callbackHashTag:this._currentCallbackHashTag
				});
				return;
			}
		}
		this._model.hideMentionSearch();
		this._model.hideHashTagSearch();
		const stringsAndEmoticons = EmoticonsManager.instance.parseStringWithShortcuts(newTextInterestedIn);
		if(stringsAndEmoticons.length<1||
			(
				(stringsAndEmoticons.length<2)
				&&(!stringsAndEmoticons[0].emoticon)
			)
		)return;
		const newNodes = stringsAndEmoticons.map(e=>{
			const {str, emoticon}=e;
			if(emoticon){
				const view = new EmoticonView({model:emoticon});
				this._disposesForEditableDivClear.push(view.dispose);
				return view.element;
			}
			return E.textNode(str);
		});
		this._addStartEndTextToNewNodes(text, indexFrom, indexTo, newNodes);
		this._editableDiv.replaceNodeWithNodes(focusNode, newNodes);
	}
	_handleEmpty(){
		this._model.hideMentionSearch();
	}
	_addStartEndTextToNewNodes(text, indexFrom, indexTo, newNodes, additionalRhsString){
		if(indexFrom>0){
			newNodes.splice(0, 0, E.textNode(text.substr(0, indexFrom)));
		}
		if(indexTo<text.length||additionalRhsString){
			let endText = text.substr(indexTo, text.length - indexTo);
			if(additionalRhsString)
				endText = endText+additionalRhsString;
			let lastNode;
			if(newNodes.length>0&&(lastNode=newNodes[newNodes.length-1]).nodeType===NodeType.Text){
				lastNode.textContent = lastNode.textContent + endText;
			}
			else{
				newNodes.push(E.textNode(endText));
			}
		}
	}
	_insertMention(mention, text, indexFrom, indexTo, focusNode){		
		const view = new MentionView({model:mention});
		this._insert(view, text, indexFrom, indexTo, focusNode);
	}
	_insertHashTag(hashTag, text, indexFrom, indexTo, focusNode){		
		console.log(hashTag);
		const view = new HashTagView({model:hashTag});
		this._insert(view, text, indexFrom, indexTo, focusNode);
	}
	_insert(view, text, indexFrom, indexTo, focusNode){
		this._disposesForEditableDivClear.push(view.dispose);
		const newNodes = [view.element];
		this._addStartEndTextToNewNodes(text, indexFrom, indexTo, newNodes, '\u00A0');
		if(this.focus)
			this.focus();
		window.editableDiv = this._editableDiv;
		this._editableDiv.replaceNodeWithNodes(focusNode, newNodes, true);
	}
	_refocus(){
		this._editableDiv.focus();
	}
	dispose(){
		this._disposes.forEach(d=>{try{d();}catch(err){console.error(err);}});
		this._orderedItemsUploadMessageMultimedias?.dispose();
	}
	_handleDragDrop(){
		this._dragDropZone = new DragDropZone({methodDroppedFiles:this._model.droppedFiles, text:'Drop file here!'});
		let isDragging = false;
		let left;
		const onLeave = (e)=>{
			e.preventDefault();
			const {relatedTarget}=e;
			if (!isDragging)return;
			if(relatedTarget !== null) {
				let t = relatedTarget;
				while(t){
					if(t===this._contextElement)return;
					t = t.parentNode;
				}
			}
			left();
		};
		left = (e)=>{
			e?.preventDefault();
			isDragging = false;
			this._element.classList.remove('doing-drag-drop');
			this._contextElement.removeEventListener('dragleave', onLeave);
			this._contextElement.removeEventListener('drop', left);
		};
		this._contextElement.addEventListener('dragenter', ()=>{
			if(isDragging)return;
            isDragging = true;
			this._element.classList.add('doing-drag-drop');
			this._contextElement.addEventListener('dragleave', onLeave);
			this._contextElement.addEventListener('drop', left);
		});
		this._contextElement.addEventListener('dragover', (event) => {
			event.preventDefault();
		});
		this._dragDropZone.addEventListener('droppedfiles', ({files})=>{
			if(isNullOrUndefined(files))return;
			const [file]=files;
			this._model.handleDropFile(file);
		});
	}
}