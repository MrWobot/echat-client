import isNullOrUndefined from '../core/isNullOrUndefined';
import eventEnable from '../core/eventEnable';
import E from '../ui_core/E';
import NodeType from '../enums/NodeType';
import KeyCode from '../enums/KeyCode';
import markEventAsHandled from '../core/markEventAsHandled';
import './EditableDiv.css';
const invisibleSpace = String.fromCharCode(65279);
export default class EditableDiv {
    constructor({model, className, placeholder, onEnter}) {
		eventEnable(this);
		this.clear= this.clear.bind(this);
		this.insertAtCaret= this.insertAtCaret.bind(this);
		this.watchTextRangeFromHere= this.watchTextRangeFromHere.bind(this);
		this.focusEnd = this.focusEnd.bind(this);
		this._handleInput = this._handleInput.bind(this);
		this._handleMouseUp = this._handleMouseUp.bind(this);
		this._updateRange = this._updateRange.bind(this);
		this._handleKeyUp = this._handleKeyUp.bind(this);
		this._deleteSelected = this._deleteSelected.bind(this);
		this._getPreviousTextSibling = this._getPreviousTextSibling.bind(this);
		this.updateInvisibleCharacters = this.updateInvisibleCharacters.bind(this);
		this._setCursorPositionOnNode= this._setCursorPositionOnNode.bind(this);
		this._skipInvisiblesToRight= this._skipInvisiblesToRight.bind(this);
		this._createInvisibleCharacterTextNode = this._createInvisibleCharacterTextNode.bind(this);
		this._reliableDelete = this._reliableDelete.bind(this);
		this._getNextTextNodeAfterElement = this._getNextTextNodeAfterElement.bind(this);
		this._getSelectedRanges = this._getSelectedRanges.bind(this);
		this.replaceNodeWithNodes = this.replaceNodeWithNodes.bind(this);
		this._watchedTextRanges = [];
		const element = E.div('editable-div');
		this._element = element;
		if(className)
			element.classList.add(className);
		element.style.resize = 'none';
		element.contentEditable=true;
		if(onEnter){
			this._onEnter = onEnter;
			this._handleKeyDown = this._handleKeyDown.bind(this);
			element.addEventListener("keydown", this._handleKeyDown);	
		}
			
		element.addEventListener("keyup", this._handleKeyUp);		
		element.addEventListener("input", this._handleInput);
		element.addEventListener("mouseup", this._handleMouseUp);
	}
	focusEnd(){
		const range = document.createRange();
		const selection = window.getSelection();
		range.setStart(this.contentElement, this.contentElement.childNodes.length);
		range.collapse(true);
		selection.removeAllRanges();
		selection.addRange(range);
	}
	focus(){
		this._element.focus();
	}
	get isFocused(){
		const selection = window.getSelection();
	}
	get hasContent(){
		const { contentElement }= this;
		const firstChildNode = contentElement.childNodes[0];
		if(!firstChildNode)
			return false;
		if(contentElement.childNodes[1])
			return true;
		if(firstChildNode.nodeType!==NodeType.Text)
			return true;
		return contentElement.childNodes[0].textContent!==invisibleSpace;
		
	}
	get element(){
		return this._element;
	}
	get contentElement(){
		return this._element;
	}
	get relaventNodes(){
		const list = [];
		this.contentElement.childNodes.forEach(n=>{
			if(n.nodeType===NodeType.Text){
				let text = n.textContent;
				text = text.replaceAll(invisibleSpace, '');
				if(text.length<1)
					return;
				list.push(text);
				return;
			}
			list.push(n);
		});
		return list;
	}
	clear(){
		console.log('CLEARED');
		this._range = null;
		this._activeChildNode = null;
		this._element.innerHTML=null;
	}
	replaceNodeWithNodes(node, nodes, goToOneAfterEnd){
		let toRight = node;
		if(nodes[0].nodeType!==NodeType.Text){
			const textNode = E.textNode(invisibleSpace);
			this._element.insertBefore(textNode, toRight);
			toRight = textNode;
		}
		nodes.reverse().forEach(n=>{
			n.contentEditable=false;
			this._element.insertBefore(n, toRight);
			toRight = n;
		});
		this._element.removeChild(node);
		this.updateInvisibleCharacters();
		const endNode = nodes[0];
		if(endNode.nodeType===NodeType.Text){
			this._setCursorPositionOnNode(endNode, goToOneAfterEnd?1:0);
			return;
		}
		const nextTextNode = this._getNextTextNodeAfterElement(nodes[0]);
		if(nextTextNode){
			if(nextTextNode.textContent===invisibleSpace){
				this._setCursorPositionOnNode(nextTextNode, 1);
			}
			else{
				this._setCursorPositionOnNode(nextTextNode, 0);
			}
		}
	}
	insertAtCaret(element, replace) {
		if (!window.getSelection)return;
		element.contentEditable=false;
		this._deleteSelected();
		this._updateRange();
		/*if(replace)
			this._range.deleteContents();*/
		// Range.createContextualFragment() would be useful here but is
		// non-standard and not supported in all browsers (IE9, for one)
		//var el = document.createElement("div");
		//el.innerHTML = html;
		/*var frag = document.createDocumentFragment(), node, lastNode;
		while ( (node = element.firstChild) ) {
			lastNode = frag.appendChild(node);
		}*/
		if(this._range){
			console.log('did range');
			this._range.insertNode(element);
		}
		else if(this._activeChildNode){
			console.log('did _activeChildNode');
			this._element.insertAfter(this._activeChildNode, element);
		}
		else{
			console.log('did else');
			this._element.appendChild(element);
		}
		this.updateInvisibleCharacters();
		const nextTextNode = this._getNextTextNodeAfterElement(element);
		if(nextTextNode){
			if(nextTextNode.textContet==invisibleSpace){
				this._setCursorPositionOnNode(nextTextNode, 1);
			}
			else{
				this._setCursorPositionOnNode(nextTextNode, 0);
			}
		}
	}
	_getNextTextNodeAfterElement(element){
		while(true){
			element = element.nextSibling;
			if(!element){
				return null;
			}
			if(element.nodeType===NodeType.Text)
				return element;
		}
	}
	watchTextRangeFromHere(){/*
		const watchedTextRange = new WatchedTextRange({node, startOffset});
		this._watchedTextRanges.push(watchedTextRange);
		return watchedTextRange;*/
	}
	_updateRange(){
		const selection = window.getSelection();
		if (!selection.getRangeAt||!selection.rangeCount)return null;
		const range = selection.getRangeAt(0);
		const nodeFromRange = range.startContainer.parentNode;
		/*let node = nodeFromRange;
		let previousNode = node;
		while(node){
			if(node===this._element) break;
			previousNode = node;
			node = node.parentNode;
		}
		if(!node/*no common ancestor)
			return null;*/
		if(nodeFromRange===this._element){
			this._range = range;
			this._activeChildNode = null;
		}
		else{
			/*
			this._range = null;this._activeChildNode = previousNode;
			*/
		}
	}
	_handleKeyDown(e){
		e=e||window.event;
		if (e.keyCode === 13){
			this._onEnter();
			e.preventDefault()
		}
		const selection = window.getSelection();
		let {anchorNode, focusNode, anchorOffset}=selection;
		
		
		
		if(e.KeyCode===KeyCode.ARROW_LEFT){
			this._skipInvisiblesToLeft({anchorOffset, focusNode, e});
			this.updateInvisibleCharacters();
		}
					
		else{
			if(anchorNode===this._element){
				const range = selection.getRangeAt(0);
				if(range.startOffset>0){
					anchorNode = this._element.childNodes[range.startOffset-1];
					focusNode = anchorNode;
				}
			}
			if(focusNode.nodeType===NodeType.Text){
				this._textBeforeModified = focusNode.textContent;
				switch(e.keyCode)
				{
					case KeyCode.ARROW_RIGHT:
						this._skipInvisiblesToRight({anchorOffset, focusNode});
						this.updateInvisibleCharacters();
						break;
					case KeyCode.ARROW_LEFT:
						this._skipInvisiblesToLeft({anchorOffset, focusNode, e});
						this.updateInvisibleCharacters();
						break;
					case KeyCode.BACKSPACE:
						this._reliableDelete({anchorOffset, focusNode, anchorNode, e});
						break;
					default:
						this.updateInvisibleCharacters();
						break;
				}
			}
		}
		setTimeout(()=>{			
			const selection = window.getSelection();
			const {focusNode}=selection;
			const range = selection.rangeCount>0?selection.getRangeAt(0):null;
			const {keyCode}=e;
			if(focusNode.nodeType===NodeType.Text)
				this.dispatchEvent({type:'modifiedTextRange',
					oldText:this._textBeforeModified,
					focusNode:selection.focusNode, 
					range, 
					keyCode});
			else
				this.dispatchEvent({type:'empty'});
		}, 0);
	}
	_getSelectedRanges(){
		const selection = window.getSelection();
		if(selection.rangeCount<1)return null;
		let ranges = null;
		for(var i=0; i<selection.rangeCount; i++){
			const range = selection.getRangeAt(i);
			if(range.endOffset > range.startOffset)
			{
				if(!ranges)ranges=[range];
				else ranges.push(range);
			}
		}
		return ranges;
	}
	_handleKeyUp(e){
		this.updateInvisibleCharacters();
	}
	_reliableDelete({anchorOffset, focusNode, anchorNode, e}){
		if(focusNode===anchorNode && anchorNode.textContent===invisibleSpace){
			//this._setCursorPositionOnNode(anchorNode, 0);
			//return;
		}
		const selection = window.getSelection();
		let range;
		const hasSelectedRange = selection.rangeCount>1||(range=selection.getRangeAt(0)).startOffset<range.endOffset;
		if(hasSelectedRange)
		{
			this._deleteSelected();
			e.preventDefault();
			return;
		}
		let node = anchorNode;
		if(node.textContent!==invisibleSpace){
			return;
		}
		const nodes =[node];
		if(node.textContent===invisibleSpace){
			const leftNode = node.previousSibling;
			if(leftNode)
				nodes.push(leftNode);
		}
		const nodeToLeftOfLeftMostDeleted = nodes[nodes.length-1].previousSibling;
		nodes.forEach(n=>this._element.removeChild(n));
		e.preventDefault();
		if(nodeToLeftOfLeftMostDeleted!=null&&nodeToLeftOfLeftMostDeleted.nodeType===NodeType.Text&&nodeToLeftOfLeftMostDeleted.length>0){
			const textContent = nodeToLeftOfLeftMostDeleted.textContent;
			if(textContent[textContent.length-1]===' ')
				nodeToLeftOfLeftMostDeleted.textContent = textContent.substring(0, textContent.length-1)+invisibleSpace;
		}
	}
	_deleteSelected(){
		const selection = window.getSelection();
		var deletedContent = false;
		for(var i=0; i<selection.rangeCount; i++){
			const range = selection.getRangeAt(i);
			if(range.endOffset - range.startOffset>0)
				deletedContent = true;
			range.deleteContents();
		}
		return deletedContent;
	}
	_skipInvisiblesToRight({anchorOffset, focusNode}){
		let text = focusNode.textContent;
		let charToRight;
		let i = anchorOffset;
		do{
			charToRight = text[i];
			if(charToRight!==invisibleSpace)
				break;
			i++;
		}while(true);
		if(i>anchorOffset){
			this._setCursorPositionOnNode(focusNode, i);
		}
	}
	_createInvisibleCharacterTextNode(){
		//console.log('_createInvisibleCharacterTextNode');
		return document.createTextNode(invisibleSpace);
	}
	updateInvisibleCharacters(){
		//console.log('updateInvisibleCharacters');
		const nodes = Array.from(this._element.childNodes);
		let previousNodeIsText = false;
		for(var node of nodes){
			const isTextNode = node.nodeType===NodeType.Text;
			if(isTextNode){
				let text = node.textContent;
				if(text.length<1){
					node.textContent = invisibleSpace;
					previousNodeIsText = true;
					continue;
				}
				const [hasInvisible, hasNonInvisible] = this._textContains(text);
				if(hasInvisible){
					if(hasNonInvisible){
						text = text.replaceAll(invisibleSpace, '');
						node.textContent = text;
						this._setCursorPositionOnNode(node, text.length);
					}
					else if(text.length>1){
						text = invisibleSpace;
						node.textContent = text;
						this._setCursorPositionOnNode(node, 0);
					}
					else if(text===invisibleSpace){
						if((node.previousSibling&&node.previousSibling.nodeType===NodeType.Text)
							||(node.nextSibling&&node.nextSibling.nodeType===NodeType.Text))
						this._element.removeChild(node);
					}
				}
			}
			else{
				if(!previousNodeIsText){
					this._element.insertBefore(this._createInvisibleCharacterTextNode(), node);
				}
			}
			previousNodeIsText=isTextNode;
		}
		if(!previousNodeIsText){
			const invisibleNode = this._createInvisibleCharacterTextNode();
			this._element.appendChild(invisibleNode);
			this._setCursorPositionOnNode(invisibleNode, 0);
		}
	}
	_textContains(text){
		let hasInvisible = false;
		let hasNonInvisible = false;
		for(var i=0; i<text.length; i++){
			const c = text[i];
			if(c===invisibleSpace){
				hasInvisible = true;
				if(hasNonInvisible)
					return [hasInvisible, hasNonInvisible];
			}
			else{
				hasNonInvisible = true;
				if(hasInvisible)
					return [hasInvisible, hasNonInvisible];
			}
		}
		return [hasInvisible, hasNonInvisible];
	}
	_skipInvisiblesToLeft({anchorOffset, focusNode, e}){
		//console.log('_skipInvisiblesToLeft');
		let text = focusNode.textContent;
		let charToLeft;
		if(text===invisibleSpace||text[anchorOffset]===invisibleSpace){
			const previousTextSibling = this._getPreviousTextSibling(focusNode);
			if(previousTextSibling){
				this._setCursorPositionOnNode(previousTextSibling, 
					previousTextSibling.textContent.length);
				e.preventDefault();
			}
			return;
		}
		let i = anchorOffset;
		do{
			charToLeft = text[i-1];
			if(charToLeft!==invisibleSpace)
				break;
			i--;
		}while(true);
		if(i<anchorOffset){
			this._setCursorPositionOnNode(focusNode, i);
		}
	}
	_getPreviousTextSibling(node){
		//console.log('_getPreviousTextSibling');
		do{
			node = node.previousSibling;
			if(!node)return null;
			if(node.nodeType===NodeType.Text)
				return node;
		}
		while(true);
	}
	_setCursorPositionOnNode(node, indexOrIndexFrom, indexTo){
		//console.log('_setCursorPositionOnNode');
        const range = document.createRange();
		range.setStart(node,indexOrIndexFrom);
		range.setEnd(node,!isNullOrUndefined(indexTo)?indexTo:indexOrIndexFrom);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
	}
	_handleMouseUp(){
		//console.log('_handleMouseUp');
		this._updateRange();
		this._element.focus();
	}
	_handleInput(e){
	}
}